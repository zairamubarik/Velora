import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {TRANSLATIONS, type TranslationDictionary} from '../data/translations';
import type {
  CartItem,
  LanguageCode,
  NotificationItem,
  Order,
  PaymentMethod,
  Product,
  PromoOffer,
  Review,
  ServerWsEvent,
} from '../types';

interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  walletAccount?: string;
  promoCode?: string;
}

interface ReviewPayload {
  productId: string;
  authorName: string;
  location: string;
  rating: number;
  title: string;
  comment: string;
}

interface StoreContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  products: Product[];
  reviews: Review[];
  promos: PromoOffer[];
  recentOrders: Order[];
  wsConnected: boolean;
  activeClients: number;
  loading: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedPromo: PromoOffer | null;
  promoError: string | null;
  applyPromoCode: (code: string) => boolean;
  clearPromoCode: () => void;
  addToCart: (product: Product, variantId: string, variantLabel: string, qty?: number) => boolean;
  updateCartQty: (productId: string, variantId: string, delta: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  inspectedProduct: Product | null;
  setInspectedProduct: (product: Product | null) => void;
  trackedOrderId: string;
  setTrackedOrderId: (id: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  activeToast: NotificationItem | null;
  dismissToast: () => void;
  browserPushEnabled: boolean;
  requestBrowserPush: () => Promise<void>;
  submitCheckout: (payload: CheckoutPayload) => Promise<Order>;
  submitReview: (payload: ReviewPayload) => Promise<Review>;
  lookupOrder: (orderId: string) => Promise<Order>;
  advanceOrderMilestone: (orderId: string) => Promise<Order>;
  restockProduct: (productId: string) => Promise<void>;
  triggerPromoBroadcast: (code?: string) => Promise<void>;
  sendContactInquiry: (payload: {
    name: string;
    email: string;
    phone: string;
    message: string;
  }) => Promise<{id: string}>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'velora_cart_v1';
const LANG_STORAGE_KEY = 'velora_lang_v1';

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // ignore storage access issues
    }
    return 'en';
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [promos, setPromos] = useState<PromoOffer[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const [activeClients, setActiveClients] = useState(1);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
  const [promoError, setPromoError] = useState<string | null>(null);

  const [bagOpen, setBagOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState('VLR-1041');

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'welcome-promo',
      kind: 'promo',
      title: 'Atelier Privilege · 15% Off',
      message: 'Use code VELORA15 at checkout for 15% off orders above $200.',
      timestamp: new Date().toISOString(),
      read: false,
      promoCode: 'VELORA15',
      discountPercent: 15,
    },
  ]);
  const [activeToast, setActiveToast] = useState<NotificationItem | null>(null);
  const [browserPushEnabled, setBrowserPushEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission === 'granted';
    }
    return false;
  });

  const browserPushRef = useRef(browserPushEnabled);
  browserPushRef.current = browserPushEnabled;

  const toastTimerRef = useRef<number | null>(null);
  const userEngagedRef = useRef(false);

  useEffect(() => {
    const markEngaged = () => {
      userEngagedRef.current = true;
    };
    window.addEventListener('pointerdown', markEngaged, {once: true});
    window.addEventListener('scroll', markEngaged, {once: true});
    return () => {
      window.removeEventListener('pointerdown', markEngaged);
      window.removeEventListener('scroll', markEngaged);
    };
  }, []);

  const t = TRANSLATIONS[lang];

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = TRANSLATIONS[lang].dir;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const pushNotification = useCallback((item: NotificationItem, showToast = true) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.id === item.id)) return prev;
      return [item, ...prev].slice(0, 30);
    });

    if (showToast) {
      setActiveToast(item);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setActiveToast(null);
      }, 6500);
    }

    if (
      browserPushRef.current &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(`Velora — ${item.title}`, {
          body: item.message,
        });
      } catch {
        // ignore sandboxed notification errors
      }
    }
  }, []);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const requestBrowserPush = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      pushNotification({
        id: `push-unsupported-${Date.now()}`,
        kind: 'promo',
        title: 'In-App Live Alerts Active',
        message: 'Live order and discount notifications will stream directly inside Velora.',
        timestamp: new Date().toISOString(),
        read: false,
      });
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      const granted = perm === 'granted';
      setBrowserPushEnabled(granted);
      pushNotification({
        id: `push-status-${Date.now()}`,
        kind: 'promo',
        title: granted ? 'Push Notifications Enabled' : 'In-App Alerts Active',
        message: granted
          ? 'You will receive instant browser push alerts for order milestones and flash drops.'
          : 'Browser popups blocked—all order & promo alerts remain live inside your Velora tray.',
        timestamp: new Date().toISOString(),
        read: false,
      });
    } catch {
      setBrowserPushEnabled(false);
    }
  }, [pushNotification]);

  // Initial REST bootstrap + live WebSocket connection with automatic reconnect
  useEffect(() => {
    let active = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let retryDelay = 1200;

    fetch('/api/bootstrap')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.promos)) setPromos(data.promos);
        if (Array.isArray(data.recentOrders)) setRecentOrders(data.recentOrders);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    function connectWs() {
      if (!active) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        if (!active) return;
        setWsConnected(true);
        retryDelay = 1200;
      };

      ws.onmessage = (event) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(String(event.data)) as ServerWsEvent;
          switch (parsed.type) {
            case 'sync:init': {
              setProducts(parsed.payload.products);
              setReviews(parsed.payload.reviews);
              setPromos(parsed.payload.promos);
              setRecentOrders(parsed.payload.recentOrders);
              setActiveClients(parsed.payload.activeClients);
              setLoading(false);
              break;
            }
            case 'presence:count': {
              setActiveClients(parsed.payload.activeClients);
              break;
            }
            case 'inventory:update': {
              const {productId, stock} = parsed.payload;
              setProducts((prev) =>
                prev.map((p) => (p.id === productId ? {...p, stock} : p)),
              );
              setInspectedProduct((prev) =>
                prev && prev.id === productId ? {...prev, stock} : prev,
              );
              // Clamp cart quantity if live stock dropped below cart qty
              setCart((prev) =>
                prev
                  .map((item) =>
                    item.productId === productId
                      ? {...item, quantity: Math.min(item.quantity, Math.max(0, stock))}
                      : item,
                  )
                  .filter((item) => item.quantity > 0),
              );
              break;
            }
            case 'order:created': {
              const order = parsed.payload;
              setRecentOrders((prev) => {
                if (prev.some((o) => o.id === order.id)) return prev;
                return [order, ...prev].slice(0, 15);
              });
              break;
            }
            case 'order:status': {
              const {orderId, status, timelineEntry, order} = parsed.payload;
              setRecentOrders((prev) => {
                const exists = prev.some((o) => o.id === orderId);
                if (!exists) return [order, ...prev].slice(0, 15);
                return prev.map((o) => (o.id === orderId ? order : o));
              });
              pushNotification(
                {
                  id: `ord-${orderId}-${status}`,
                  kind: 'order',
                  title: `Order ${orderId} · ${status}`,
                  message: timelineEntry.note,
                  timestamp: timelineEntry.timestamp,
                  read: false,
                  orderId,
                },
                true,
              );
              break;
            }
            case 'review:created': {
              const {review, productId, ratingAvg, reviewCount} = parsed.payload;
              setReviews((prev) => {
                if (prev.some((r) => r.id === review.id)) return prev;
                return [review, ...prev];
              });
              setProducts((prev) =>
                prev.map((p) =>
                  p.id === productId ? {...p, ratingAvg, reviewCount} : p,
                ),
              );
              break;
            }
            case 'promo:push': {
              const promo = parsed.payload;
              pushNotification(
                {
                  id: promo.pushId,
                  kind: 'promo',
                  title: promo.title,
                  message: `${promo.description} Code: ${promo.code}`,
                  timestamp: promo.pushedAt,
                  read: false,
                  promoCode: promo.code,
                  discountPercent: promo.discountPercent,
                },
                userEngagedRef.current,
              );
              break;
            }
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (!active) return;
        setWsConnected(false);
        reconnectTimer = window.setTimeout(() => {
          retryDelay = Math.min(retryDelay * 1.5, 10000);
          connectWs();
        }, retryDelay);
      };

      ws.onerror = () => {
        ws?.close();
      };
    }

    connectWs();

    return () => {
      active = false;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [pushNotification]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const appliedPromo = useMemo(() => {
    if (!appliedPromoCode) return null;
    const found = promos.find((p) => p.code === appliedPromoCode) || null;
    if (!found) return null;
    if (cartSubtotal < found.minSubtotal) return null;
    return found;
  }, [appliedPromoCode, promos, cartSubtotal]);

  const applyPromoCode = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setAppliedPromoCode('');
        setPromoError(null);
        return false;
      }
      const found = promos.find((p) => p.code === code);
      if (!found) {
        setPromoError(`Code "${code}" not recognized. Try VELORA15, SAPPHIRE20, or LUMEN10.`);
        return false;
      }
      if (cartSubtotal < found.minSubtotal) {
        setPromoError(`${found.code} requires a subtotal of at least $${found.minSubtotal}.`);
        return false;
      }
      setAppliedPromoCode(found.code);
      setPromoError(null);
      return true;
    },
    [promos, cartSubtotal],
  );

  const clearPromoCode = useCallback(() => {
    setAppliedPromoCode('');
    setPromoError(null);
  }, []);

  const addToCart = useCallback(
    (product: Product, variantId: string, variantLabel: string, qty = 1): boolean => {
      if (product.stock <= 0) return false;
      let added = false;
      setCart((prev) => {
        const existingQtyForProduct = prev
          .filter((i) => i.productId === product.id)
          .reduce((acc, i) => acc + i.quantity, 0);
        if (existingQtyForProduct + qty > product.stock) {
          return prev;
        }
        added = true;
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantId === variantId,
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx ? {...item, quantity: item.quantity + qty} : item,
          );
        }
        return [...prev, {productId: product.id, variantId, variantLabel, quantity: qty}];
      });
      return added;
    },
    [],
  );

  const updateCartQty = useCallback(
    (productId: string, variantId: string, delta: number) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? product.stock : 0;
      setCart((prev) => {
        const totalOtherVariants = prev
          .filter((i) => i.productId === productId && i.variantId !== variantId)
          .reduce((acc, i) => acc + i.quantity, 0);
        return prev
          .map((item) => {
            if (item.productId !== productId || item.variantId !== variantId) return item;
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return {...item, quantity: 0};
            if (totalOtherVariants + nextQty > maxStock) return item;
            return {...item, quantity: nextQty};
          })
          .filter((item) => item.quantity > 0);
      });
    },
    [products],
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromoCode('');
    setPromoError(null);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({...n, read: true})));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const submitCheckout = useCallback(
    async (payload: CheckoutPayload): Promise<Order> => {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...payload,
          promoCode: payload.promoCode || appliedPromo?.code || '',
          items: cart.map((item) => ({
            productId: item.productId,
            variantLabel: item.variantLabel,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Payment authorization failed.');
      }
      const order = data.order as Order;
      setTrackedOrderId(order.id);
      clearCart();
      pushNotification(
        {
          id: `ord-confirm-${order.id}`,
          kind: 'order',
          title: `Order ${order.id} Confirmed`,
          message: `Payment authorized ($${order.total.toLocaleString()}). Live courier updates enabled.`,
          timestamp: order.createdAt,
          read: false,
          orderId: order.id,
        },
        true,
      );
      return order;
    },
    [appliedPromo, cart, clearCart, pushNotification],
  );

  const submitReview = useCallback(async (payload: ReviewPayload): Promise<Review> => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not publish review.');
    }
    return data.review as Review;
  }, []);

  const lookupOrder = useCallback(async (orderId: string): Promise<Order> => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Order not found.');
    }
    const order = data.order as Order;
    setRecentOrders((prev) => {
      if (prev.some((o) => o.id === order.id)) {
        return prev.map((o) => (o.id === order.id ? order : o));
      }
      return [order, ...prev];
    });
    setTrackedOrderId(order.id);
    return order;
  }, []);

  const advanceOrderMilestone = useCallback(async (orderId: string): Promise<Order> => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/advance`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to advance order milestone.');
    }
    return data.order as Order;
  }, []);

  const restockProduct = useCallback(async (productId: string) => {
    await fetch('/api/inventory/restock', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({productId, delta: 5}),
    });
  }, []);

  const triggerPromoBroadcast = useCallback(async (code?: string) => {
    userEngagedRef.current = true;
    await fetch('/api/promos/broadcast', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({code}),
    });
  }, []);

  const sendContactInquiry = useCallback(
    async (payload: {name: string; email: string; phone: string; message: string}) => {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit inquiry.');
      }
      return data.inquiry as {id: string};
    },
    [],
  );

  const value: StoreContextValue = {
    lang,
    setLang,
    t,
    products,
    reviews,
    promos,
    recentOrders,
    wsConnected,
    activeClients,
    loading,
    cart,
    cartCount,
    cartSubtotal,
    appliedPromo,
    promoError,
    applyPromoCode,
    clearPromoCode,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    bagOpen,
    setBagOpen,
    notificationsOpen,
    setNotificationsOpen,
    inspectedProduct,
    setInspectedProduct,
    trackedOrderId,
    setTrackedOrderId,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    activeToast,
    dismissToast,
    browserPushEnabled,
    requestBrowserPush,
    submitCheckout,
    submitReview,
    lookupOrder,
    advanceOrderMilestone,
    restockProduct,
    triggerPromoBroadcast,
    sendContactInquiry,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
