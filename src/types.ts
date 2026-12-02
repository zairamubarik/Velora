export type LanguageCode = 'en' | 'ur' | 'ar' | 'fr';

export type ProductCategory = 'all' | 'timepieces' | 'fragrance' | 'eyewear' | 'leather' | 'audio';

export type OrderStage =
  | 'Confirmed'
  | 'Quality Verified'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered';

export type PaymentMethod = 'card' | 'wallet' | 'cod';

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  isSvgShowcase?: boolean;
  stock: number;
  initialStock: number;
  lowStockThreshold: number;
  ratingAvg: number;
  reviewCount: number;
  description: string;
  specs: string[];
  variants: ProductVariant[];
  featuredTag?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  authorName: string;
  location: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface PromoOffer {
  code: string;
  discountPercent: number;
  title: string;
  description: string;
  minSubtotal: number;
  expiresLabel: string;
}

export interface OrderItemSummary {
  productId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderTimelineEntry {
  stage: OrderStage;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  transactionToken: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  cardLast4?: string;
  items: OrderItemSummary[];
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  status: OrderStage;
  createdAt: string;
  timeline: OrderTimelineEntry[];
}

export interface NotificationItem {
  id: string;
  kind: 'order' | 'promo' | 'inventory';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  orderId?: string;
  promoCode?: string;
  discountPercent?: number;
}

export interface StoreBootstrapPayload {
  products: Product[];
  reviews: Review[];
  promos: PromoOffer[];
  recentOrders: Order[];
}

export type ServerWsEvent =
  | {
      type: 'sync:init';
      payload: StoreBootstrapPayload & { activeClients: number };
    }
  | {
      type: 'inventory:update';
      payload: {
        productId: string;
        stock: number;
        reason: string;
        updatedAt: string;
      };
    }
  | {
      type: 'order:created';
      payload: Order;
    }
  | {
      type: 'order:status';
      payload: {
        orderId: string;
        status: OrderStage;
        timelineEntry: OrderTimelineEntry;
        order: Order;
      };
    }
  | {
      type: 'review:created';
      payload: {
        review: Review;
        productId: string;
        ratingAvg: number;
        reviewCount: number;
      };
    }
  | {
      type: 'promo:push';
      payload: PromoOffer & { pushId: string; pushedAt: string };
    }
  | {
      type: 'presence:count';
      payload: { activeClients: number };
    };
