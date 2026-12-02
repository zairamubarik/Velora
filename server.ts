import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {createServer as createViteServer} from 'vite';
import {WebSocket, WebSocketServer} from 'ws';
import type {
  Order,
  OrderItemSummary,
  OrderStage,
  PaymentMethod,
  Product,
  PromoOffer,
  Review,
  ServerWsEvent,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'velora-store.json');

interface PersistedStore {
  products: Product[];
  reviews: Review[];
  orders: Order[];
  promos: PromoOffer[];
  orderSeq: number;
  inquiries: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    createdAt: string;
  }>;
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'vlr-watch-01',
    sku: 'VLR-CHR-01',
    name: 'Sapphire Nocturne Automatic',
    subtitle: '40mm Brushed Steel · Midnight Sunburst Dial',
    category: 'timepieces',
    price: 680,
    compareAtPrice: 790,
    imageUrl: '/src/assets/images/product_sapphire_watch_1796237237779.jpg',
    stock: 9,
    initialStock: 18,
    lowStockThreshold: 4,
    ratingAvg: 4.9,
    reviewCount: 3,
    featuredTag: 'Signature Piece',
    description:
      'Engineered with an anti-reflective sapphire crystal, 316L brushed surgical steel bracelet, and an automatic caliber tuned for luminous night-to-day precision.',
    specs: [
      '40mm 316L Stainless Steel Case',
      'Domed Sapphire Crystal with AR Coating',
      '100m Water Resistance · 72h Power Reserve',
      '2-Year Velora Atelier Warranty',
    ],
    variants: [
      {id: 'midnight-steel', label: 'Midnight Steel', swatchHex: '#0B1F44'},
      {id: 'cobalt-leather', label: 'Cobalt Alligator', swatchHex: '#1D4ED8'},
      {id: 'arctic-silver', label: 'Arctic Silver', swatchHex: '#CBD5E1'},
    ],
  },
  {
    id: 'vlr-perfume-02',
    sku: 'VLR-FRG-02',
    name: 'Cobalt Aeterna Extrait',
    subtitle: '100ml Faceted Crystal · Bergamot & White Amber',
    category: 'fragrance',
    price: 245,
    compareAtPrice: 290,
    imageUrl: '/src/assets/images/product_lumina_fragrance_1796237236974.jpg',
    stock: 6,
    initialStock: 24,
    lowStockThreshold: 5,
    ratingAvg: 4.8,
    reviewCount: 2,
    featuredTag: 'Small Batch',
    description:
      'Housed in hand-faceted cobalt crystal, Cobalt Aeterna opens with Sicilian bergamot and iced cardamom over mineral iris and warm white ambergris.',
    specs: [
      '32% Extrait de Parfum Concentration',
      'Faceted Cobalt Crystal Flacon (100ml)',
      '12+ Hour Skin Projection',
      'Refillable Machined Chrome Atomizer',
    ],
    variants: [
      {id: 'extrait-100ml', label: '100ml Extrait', swatchHex: '#1E3A8A'},
      {id: 'travel-50ml', label: '50ml Travel Edition', swatchHex: '#60A5FA'},
    ],
  },
  {
    id: 'vlr-eyewear-03',
    sku: 'VLR-EYE-03',
    name: 'Architect Navy Optical',
    subtitle: 'Japanese Acetate · Brushed Titanium Temples',
    category: 'eyewear',
    price: 310,
    imageUrl: '/src/assets/images/product_velora_sunglasses_1796237237260.jpg',
    stock: 11,
    initialStock: 20,
    lowStockThreshold: 4,
    ratingAvg: 4.9,
    reviewCount: 2,
    featuredTag: 'Polarized UV400',
    description:
      'Carved from translucent deep-navy cellulose acetate and balanced with featherlight Japanese titanium temples and polarized slate-sapphire mineral lenses.',
    specs: [
      'Hand-Finished Cellulose Acetate Frame',
      'Beta-Titanium Engraved Bridge & Arms',
      'CR-39 Polarized Anti-Glare Optics',
      'Includes Midnight Leather Hard Case',
    ],
    variants: [
      {id: 'navy-titanium', label: 'Navy & Titanium', swatchHex: '#0F2958'},
      {id: 'slate-chrome', label: 'Deep Slate Chrome', swatchHex: '#475569'},
    ],
  },
  {
    id: 'vlr-leather-04',
    sku: 'VLR-LTH-04',
    name: 'Atelier Calfskin & Pen Set',
    subtitle: 'Full-Grain Midnight Hide · Sterling Rollerball',
    category: 'leather',
    price: 295,
    compareAtPrice: 340,
    imageUrl: '/src/assets/images/product_atelier_leather_1796237237772.jpg',
    stock: 4,
    initialStock: 15,
    lowStockThreshold: 5,
    ratingAvg: 5.0,
    reviewCount: 1,
    featuredTag: 'Low Stock',
    description:
      'A tactile pairing of vegetable-tanned midnight calfskin bifold craftsmanship and a diamond-knurled solid silver rollerball pen built for everyday poise.',
    specs: [
      'Full-Grain Italian Calfskin (6 Card Slots)',
      'RFID Shielded Interior Lining',
      'Diamond-Knurled Machined Brass & Silver Pen',
      'Presented in Linen Atelier Gift Box',
    ],
    variants: [
      {id: 'midnight-silver', label: 'Midnight & Silver', swatchHex: '#0A1A3A'},
      {id: 'royal-pebble', label: 'Royal Pebble Grain', swatchHex: '#1E40AF'},
    ],
  },
  {
    id: 'vlr-audio-05',
    sku: 'VLR-AUD-05',
    name: 'Aura Sapphire Studio ANC',
    subtitle: 'Anodized Navy Aluminum · Pearl Lambskin Cups',
    category: 'audio',
    price: 540,
    imageUrl: '/src/assets/images/product_acoustic_headphones_1796237238863.jpg',
    stock: 7,
    initialStock: 16,
    lowStockThreshold: 4,
    ratingAvg: 4.9,
    reviewCount: 1,
    featuredTag: 'Flagship Audio',
    description:
      '40mm beryllium-coated acoustic drivers framed in anodized midnight aluminum and whisper-soft pearl white lambskin cushions for studio-grade clarity.',
    specs: [
      'Hybrid Adaptive Active Noise Cancellation',
      '45-Hour Battery · USB-C Lossless DAC',
      'Bluetooth 5.4 Multipoint & Spatial Audio',
      'Includes Sculpted Desk Display Stand',
    ],
    variants: [
      {id: 'navy-pearl', label: 'Navy & Pearl White', swatchHex: '#1E3A8A'},
      {id: 'obsidian-ice', label: 'Obsidian & Ice Blue', swatchHex: '#3B82F6'},
    ],
  },
  {
    id: 'vlr-vault-06',
    sku: 'VLR-VLT-06',
    name: 'Velora Collector Vault Pass',
    subtitle: 'Engraved Metal Concierge Edition · Gift Credit',
    category: 'leather',
    price: 500,
    imageUrl: '',
    isSvgShowcase: true,
    stock: 14,
    initialStock: 25,
    lowStockThreshold: 4,
    ratingAvg: 5.0,
    reviewCount: 1,
    featuredTag: 'Concierge Gift',
    description:
      'Delivered as a laser-engraved deep sapphire stainless collector card inside a velvet presentation folio, unlocking $500 storefront credit and priority dispatch.',
    specs: [
      'Laser-Engraved Anodized Sapphire Metal Card',
      '$500 Instant Digital & Boutique Credit',
      'Complimentary Express Courier Worldwide',
      'Dedicated WhatsApp Concierge Access',
    ],
    variants: [
      {id: 'sapphire-500', label: 'Sapphire Edition ($500)', swatchHex: '#061128'},
      {id: 'platinum-folio', label: 'Pearl Folio Packaging', swatchHex: '#E2E8F0'},
    ],
  },
];

const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'vlr-watch-01',
    productName: 'Sapphire Nocturne Automatic',
    authorName: 'Hamza Tariq',
    location: 'Lahore',
    rating: 5,
    title: 'The sunburst blue dial catches light effortlessly',
    comment:
      'Arrived sealed with real-time courier updates at every milestone. The brushed steel links and deep sapphire dial look far sharper in person than studio photos.',
    verifiedPurchase: true,
    createdAt: '2026-11-24T14:20:00.000Z',
  },
  {
    id: 'rev-2',
    productId: 'vlr-perfume-02',
    productName: 'Cobalt Aeterna Extrait',
    authorName: 'Amina Al-Mansoor',
    location: 'Dubai',
    rating: 5,
    title: 'Crisp mineral opening that lasts through the evening',
    comment:
      'The cobalt crystal bottle is a centerpiece on my vanity. Two sprays stayed luminous for over ten hours during an outdoor dinner.',
    verifiedPurchase: true,
    createdAt: '2026-11-26T09:15:00.000Z',
  },
  {
    id: 'rev-3',
    productId: 'vlr-eyewear-03',
    productName: 'Architect Navy Optical',
    authorName: 'Daniel Mercer',
    location: 'London',
    rating: 5,
    title: 'Zero bridge pressure and crisp polarization',
    comment:
      'The titanium temples balance the navy acetate frame so well I forget I am wearing them. Checkout and express tracking were seamless.',
    verifiedPurchase: true,
    createdAt: '2026-11-28T17:45:00.000Z',
  },
  {
    id: 'rev-4',
    productId: 'vlr-leather-04',
    productName: 'Atelier Calfskin & Pen Set',
    authorName: 'Zainab Qureshi',
    location: 'Karachi',
    rating: 5,
    title: 'Gift packaging and stitching are museum-grade',
    comment:
      'Purchased for an executive anniversary gift. Reached out to +92 342 7533805 for custom ribbon wrapping and the team confirmed within ten minutes.',
    verifiedPurchase: true,
    createdAt: '2026-11-29T11:05:00.000Z',
  },
  {
    id: 'rev-5',
    productId: 'vlr-audio-05',
    productName: 'Aura Sapphire Studio ANC',
    authorName: 'Claire Moreau',
    location: 'Paris',
    rating: 5,
    title: 'Reference clarity with pearl-soft ear cushions',
    comment:
      'The anodized navy frame paired with pearl white leather feels refined, and the active noise cancellation silences cabin hum completely.',
    verifiedPurchase: true,
    createdAt: '2026-11-30T19:30:00.000Z',
  },
  {
    id: 'rev-6',
    productId: 'vlr-watch-01',
    productName: 'Sapphire Nocturne Automatic',
    authorName: 'Saad Mahmood',
    location: 'Islamabad',
    rating: 4,
    title: 'Impressive lume and fast courier tracking',
    comment:
      'Live order notifications kept me updated from verification to doorstep delivery. Sizing the steel bracelet took two minutes.',
    verifiedPurchase: true,
    createdAt: '2026-12-01T12:10:00.000Z',
  },
];

const INITIAL_PROMOS: PromoOffer[] = [
  {
    code: 'VELORA15',
    discountPercent: 15,
    title: '15% Atelier Welcome Privilege',
    description: 'Enjoy 15% off any order above $200 with complimentary insured courier delivery.',
    minSubtotal: 200,
    expiresLabel: 'Active Today',
  },
  {
    code: 'SAPPHIRE20',
    discountPercent: 20,
    title: '20% Collector Vault Flash Drop',
    description: 'Priority 20% discount unlocked for purchases over $500 across all signature lines.',
    minSubtotal: 500,
    expiresLabel: 'Limited Allocation',
  },
  {
    code: 'LUMEN10',
    discountPercent: 10,
    title: '10% Instant Checkout Reward',
    description: 'Apply instantly to any fragrance, eyewear, or timepiece order with zero minimum.',
    minSubtotal: 0,
    expiresLabel: 'Member Perks',
  },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'VLR-1041',
    transactionToken: 'txn_velora_9a82f1c4b7e0',
    customerName: 'Hamza Tariq',
    customerEmail: 'hamza.t@example.com',
    customerPhone: '+92 300 4412098',
    shippingAddress: 'Suite 14, Gulberg Galleria',
    city: 'Lahore',
    paymentMethod: 'card',
    cardLast4: '4242',
    items: [
      {
        productId: 'vlr-watch-01',
        productName: 'Sapphire Nocturne Automatic',
        variantLabel: 'Midnight Steel',
        quantity: 1,
        unitPrice: 680,
      },
    ],
    subtotal: 680,
    discountAmount: 102,
    promoCode: 'VELORA15',
    shippingFee: 0,
    total: 578,
    status: 'Out for Delivery',
    createdAt: '2026-12-02T07:30:00.000Z',
    timeline: [
      {
        stage: 'Confirmed',
        timestamp: '2026-12-02T07:30:00.000Z',
        note: 'Encrypted payment authorized & stock reserved.',
      },
      {
        stage: 'Quality Verified',
        timestamp: '2026-12-02T08:15:00.000Z',
        note: 'Atelier master watchmaker completed 12-point inspection.',
      },
      {
        stage: 'Dispatched',
        timestamp: '2026-12-02T09:10:00.000Z',
        note: 'Handed to Velora Priority Insured Courier.',
      },
      {
        stage: 'Out for Delivery',
        timestamp: '2026-12-02T10:25:00.000Z',
        note: 'Courier en route to Gulberg Galleria, Lahore.',
      },
    ],
  },
];

function loadOrCreateStore(): PersistedStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as PersistedStore;
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Initializing fresh Velora store state:', err);
  }
  const fresh: PersistedStore = {
    products: INITIAL_PRODUCTS,
    reviews: INITIAL_REVIEWS,
    orders: INITIAL_ORDERS,
    promos: INITIAL_PROMOS,
    orderSeq: 1042,
    inquiries: [],
  };
  saveStore(fresh);
  return fresh;
}

function saveStore(store: PersistedStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

function passesLuhnCheck(digits: string): boolean {
  const clean = digits.replace(/\D/g, '');
  if (clean.length < 13 || clean.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let d = Number(clean[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

const ORDER_STAGE_SEQUENCE: Array<{stage: OrderStage; note: string; delayMs: number}> = [
  {
    stage: 'Quality Verified',
    note: 'Atelier quality inspection & anti-tamper seal completed.',
    delayMs: 7000,
  },
  {
    stage: 'Dispatched',
    note: 'Insured Velora Express parcel scanned at dispatch hub.',
    delayMs: 15000,
  },
  {
    stage: 'Out for Delivery',
    note: 'Dedicated courier has departed for final delivery address.',
    delayMs: 24000,
  },
  {
    stage: 'Delivered',
    note: 'Delivered and signed at destination.',
    delayMs: 34000,
  },
];

async function startServer() {
  const store = loadOrCreateStore();
  const app = express();
  app.use(express.json({limit: '1mb'}));

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({server: httpServer, path: '/ws'});

  function broadcast(event: ServerWsEvent): void {
    const serialized = JSON.stringify(event);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  }

  function broadcastPresence(): void {
    let activeClients = 0;
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) activeClients++;
    }
    broadcast({type: 'presence:count', payload: {activeClients}});
  }

  wss.on('connection', (ws) => {
    let activeClients = 0;
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) activeClients++;
    }
    const initEvent: ServerWsEvent = {
      type: 'sync:init',
      payload: {
        products: store.products,
        reviews: store.reviews,
        promos: store.promos,
        recentOrders: store.orders.slice(0, 12),
        activeClients,
      },
    };
    ws.send(JSON.stringify(initEvent));
    broadcastPresence();

    ws.on('close', () => {
      broadcastPresence();
    });
  });

  function scheduleOrderProgression(orderId: string): void {
    for (const step of ORDER_STAGE_SEQUENCE) {
      setTimeout(() => {
        const order = store.orders.find((o) => o.id === orderId);
        if (!order) return;
        const alreadyHas = order.timeline.some((t) => t.stage === step.stage);
        if (alreadyHas) return;
        const entry = {
          stage: step.stage,
          timestamp: new Date().toISOString(),
          note: step.note,
        };
        order.status = step.stage;
        order.timeline.push(entry);
        saveStore(store);
        broadcast({
          type: 'order:status',
          payload: {
            orderId: order.id,
            status: step.stage,
            timelineEntry: entry,
            order,
          },
        });
      }, step.delayMs);
    }
  }

  // REST API: Initial store snapshot
  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      products: store.products,
      reviews: store.reviews,
      promos: store.promos,
      recentOrders: store.orders.slice(0, 12),
    });
  });

  // REST API: Lookup single order by ID
  app.get('/api/orders/:id', (req, res) => {
    const id = String(req.params.id || '').trim().toUpperCase();
    const order = store.orders.find((o) => o.id.toUpperCase() === id);
    if (!order) {
      res.status(404).json({error: 'Order not found. Check your Velora order code (e.g. VLR-1041).'});
      return;
    }
    res.json({order});
  });

  // REST API: Advance an order to its next courier milestone manually
  app.post('/api/orders/:id/advance', (req, res) => {
    const id = String(req.params.id || '').trim().toUpperCase();
    const order = store.orders.find((o) => o.id.toUpperCase() === id);
    if (!order) {
      res.status(404).json({error: 'Order not found.'});
      return;
    }
    const nextStep = ORDER_STAGE_SEQUENCE.find(
      (step) => !order.timeline.some((entry) => entry.stage === step.stage),
    );
    if (!nextStep) {
      res.json({order, message: 'Order is already delivered.'});
      return;
    }
    const entry = {
      stage: nextStep.stage,
      timestamp: new Date().toISOString(),
      note: nextStep.note,
    };
    order.status = nextStep.stage;
    order.timeline.push(entry);
    saveStore(store);
    broadcast({
      type: 'order:status',
      payload: {
        orderId: order.id,
        status: nextStep.stage,
        timelineEntry: entry,
        order,
      },
    });
    res.json({order});
  });

  // REST API: Secure Payment Gateway + Atomic Inventory Checkout
  app.post('/api/checkout', (req, res) => {
    const body = req.body as {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      shippingAddress?: string;
      city?: string;
      paymentMethod?: PaymentMethod;
      cardNumber?: string;
      cardExpiry?: string;
      cardCvv?: string;
      walletAccount?: string;
      promoCode?: string;
      items?: Array<{productId: string; variantLabel: string; quantity: number}>;
    };

    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const shippingAddress = String(body.shippingAddress || '').trim();
    const city = String(body.city || '').trim();
    const paymentMethod: PaymentMethod =
      body.paymentMethod === 'wallet' || body.paymentMethod === 'cod' ? body.paymentMethod : 'card';

    if (!customerName || !customerEmail.includes('@') || !customerPhone || !shippingAddress || !city) {
      res.status(400).json({error: 'Please complete all required shipping and contact fields.'});
      return;
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({error: 'Your shopping bag is empty.'});
      return;
    }

    let cardLast4: string | undefined;
    if (paymentMethod === 'card') {
      const cleanCard = String(body.cardNumber || '').replace(/\D/g, '');
      const expiry = String(body.cardExpiry || '').trim();
      const cvv = String(body.cardCvv || '').replace(/\D/g, '');
      if (!passesLuhnCheck(cleanCard)) {
        res.status(400).json({error: 'Invalid card number. Please verify the 16-digit card number.'});
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        res.status(400).json({error: 'Invalid expiry date. Use MM/YY format.'});
        return;
      }
      if (cvv.length < 3 || cvv.length > 4) {
        res.status(400).json({error: 'Invalid security code (CVV).'});
        return;
      }
      cardLast4 = cleanCard.slice(-4);
    } else if (paymentMethod === 'wallet') {
      const walletAccount = String(body.walletAccount || '').trim();
      if (walletAccount.length < 6) {
        res.status(400).json({error: 'Enter a valid digital wallet phone or account ID.'});
        return;
      }
    }

    // Aggregate quantities per productId to verify atomic stock availability
    const requestedTotals = new Map<string, number>();
    for (const item of body.items) {
      const qty = Math.floor(Number(item.quantity));
      if (!item.productId || !Number.isFinite(qty) || qty <= 0) {
        res.status(400).json({error: 'Invalid item quantity in bag.'});
        return;
      }
      requestedTotals.set(item.productId, (requestedTotals.get(item.productId) || 0) + qty);
    }

    for (const [productId, totalQty] of requestedTotals.entries()) {
      const product = store.products.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({error: 'One or more products in your bag are unavailable.'});
        return;
      }
      if (product.stock < totalQty) {
        res.status(409).json({
          error: `Insufficient live inventory for "${product.name}". Only ${product.stock} remaining.`,
          productId: product.id,
          availableStock: product.stock,
        });
        return;
      }
    }

    // Deduct stock atomically
    const orderItems: OrderItemSummary[] = [];
    let subtotal = 0;

    for (const item of body.items) {
      const product = store.products.find((p) => p.id === item.productId)!;
      const qty = Math.floor(Number(item.quantity));
      product.stock -= qty;
      subtotal += product.price * qty;
      orderItems.push({
        productId: product.id,
        productName: product.name,
        variantLabel: String(item.variantLabel || product.variants[0]?.label || 'Standard'),
        quantity: qty,
        unitPrice: product.price,
      });
    }

    // Apply promo code if valid
    const promoInput = String(body.promoCode || '').trim().toUpperCase();
    let appliedPromo: PromoOffer | undefined;
    let discountAmount = 0;
    if (promoInput) {
      const found = store.promos.find((p) => p.code === promoInput);
      if (!found) {
        // Rollback stock if invalid promo code explicitly submitted
        for (const item of orderItems) {
          const product = store.products.find((p) => p.id === item.productId);
          if (product) product.stock += item.quantity;
        }
        res.status(400).json({error: `Promo code "${promoInput}" is invalid or expired.`});
        return;
      }
      if (subtotal < found.minSubtotal) {
        for (const item of orderItems) {
          const product = store.products.find((p) => p.id === item.productId);
          if (product) product.stock += item.quantity;
        }
        res.status(400).json({
          error: `Promo "${found.code}" requires a minimum subtotal of $${found.minSubtotal}.`,
        });
        return;
      }
      appliedPromo = found;
      discountAmount = Math.round((subtotal * found.discountPercent) / 100);
    }

    const shippingFee = subtotal - discountAmount >= 250 ? 0 : 18;
    const total = Math.max(0, subtotal - discountAmount + shippingFee);
    const nowIso = new Date().toISOString();
    const orderId = `VLR-${store.orderSeq++}`;
    const transactionToken = `txn_velora_${crypto.randomBytes(6).toString('hex')}`;

    const newOrder: Order = {
      id: orderId,
      transactionToken,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      paymentMethod,
      cardLast4,
      items: orderItems,
      subtotal,
      discountAmount,
      promoCode: appliedPromo?.code,
      shippingFee,
      total,
      status: 'Confirmed',
      createdAt: nowIso,
      timeline: [
        {
          stage: 'Confirmed',
          timestamp: nowIso,
          note:
            paymentMethod === 'cod'
              ? 'Order confirmed with Cash on Delivery verification.'
              : `Encrypted gateway payment authorized (${transactionToken.slice(0, 18)}...).`,
        },
      ],
    };

    store.orders.unshift(newOrder);
    saveStore(store);

    // Broadcast real-time inventory deductions & new order event
    for (const [productId] of requestedTotals.entries()) {
      const updated = store.products.find((p) => p.id === productId);
      if (updated) {
        broadcast({
          type: 'inventory:update',
          payload: {
            productId: updated.id,
            stock: updated.stock,
            reason: `Reserved for ${orderId}`,
            updatedAt: nowIso,
          },
        });
      }
    }

    broadcast({type: 'order:created', payload: newOrder});
    scheduleOrderProgression(newOrder.id);

    res.status(201).json({order: newOrder});
  });

  // REST API: Restock an item (for inventory management & testing out-of-stock recovery)
  app.post('/api/inventory/restock', (req, res) => {
    const body = req.body as {productId?: string; delta?: number};
    const product = store.products.find((p) => p.id === body.productId);
    if (!product) {
      res.status(404).json({error: 'Product not found.'});
      return;
    }
    const delta = Math.max(1, Math.min(25, Math.floor(Number(body.delta || 5))));
    product.stock += delta;
    saveStore(store);
    const updatedAt = new Date().toISOString();
    broadcast({
      type: 'inventory:update',
      payload: {
        productId: product.id,
        stock: product.stock,
        reason: `Atelier restock (+${delta})`,
        updatedAt,
      },
    });
    res.json({product});
  });

  // REST API: Submit a new customer review
  app.post('/api/reviews', (req, res) => {
    const body = req.body as {
      productId?: string;
      authorName?: string;
      location?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };

    const product = store.products.find((p) => p.id === body.productId);
    if (!product) {
      res.status(404).json({error: 'Please select a valid product.'});
      return;
    }
    const authorName = String(body.authorName || '').trim();
    const location = String(body.location || '').trim() || 'Verified Buyer';
    const title = String(body.title || '').trim();
    const comment = String(body.comment || '').trim();
    const rating = Math.round(Number(body.rating));

    if (!authorName || !title || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      res.status(400).json({error: 'Please provide your name, rating (1–5), title, and review.'});
      return;
    }

    const review: Review = {
      id: `rev-${crypto.randomBytes(4).toString('hex')}`,
      productId: product.id,
      productName: product.name,
      authorName,
      location,
      rating,
      title,
      comment,
      verifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };

    store.reviews.unshift(review);

    const productReviews = store.reviews.filter((r) => r.productId === product.id);
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    product.reviewCount = productReviews.length;
    product.ratingAvg = Number((sum / productReviews.length).toFixed(1));
    saveStore(store);

    broadcast({
      type: 'review:created',
      payload: {
        review,
        productId: product.id,
        ratingAvg: product.ratingAvg,
        reviewCount: product.reviewCount,
      },
    });

    res.status(201).json({review, product});
  });

  // REST API: Trigger a dynamic promotional push broadcast to connected shoppers
  app.post('/api/promos/broadcast', (req, res) => {
    const body = req.body as {code?: string};
    const requested = String(body.code || '').trim().toUpperCase();
    const promo =
      store.promos.find((p) => p.code === requested) ||
      store.promos[Math.floor(Math.random() * store.promos.length)];

    const pushPayload = {
      ...promo,
      pushId: `push-${crypto.randomBytes(4).toString('hex')}`,
      pushedAt: new Date().toISOString(),
    };
    broadcast({type: 'promo:push', payload: pushPayload});
    res.json({promo: pushPayload});
  });

  // REST API: Concierge contact form
  app.post('/api/contact', (req, res) => {
    const body = req.body as {name?: string; email?: string; phone?: string; message?: string};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const message = String(body.message || '').trim();
    if (!name || !email.includes('@') || !message) {
      res.status(400).json({error: 'Please enter your name, valid email, and inquiry.'});
      return;
    }
    const inquiry = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      email,
      phone,
      message,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({inquiry});
  });

  // Periodic server-side promotional campaign dispatch (every 75s to engaged connected clients)
  let promoIndex = 0;
  setInterval(() => {
    if (wss.clients.size === 0) return;
    const promo = store.promos[promoIndex % store.promos.length];
    promoIndex++;
    broadcast({
      type: 'promo:push',
      payload: {
        ...promo,
        pushId: `push-${crypto.randomBytes(4).toString('hex')}`,
        pushedAt: new Date().toISOString(),
      },
    });
  }, 75000);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Velora server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Velora server:', err);
  process.exit(1);
});
