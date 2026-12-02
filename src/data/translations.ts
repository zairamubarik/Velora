import type {LanguageCode} from '../types';

export interface TranslationDictionary {
  dir: 'ltr' | 'rtl';
  langName: string;
  promoRibbon: string;
  applyCode: string;
  navCollection: string;
  navReviews: string;
  navTrack: string;
  navContact: string;
  bagButton: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  kpiDispatchLabel: string;
  kpiDispatchValue: string;
  kpiPaymentLabel: string;
  kpiPaymentValue: string;
  kpiStockLabel: string;
  kpiStockValue: string;
  kpiRatingLabel: string;
  kpiRatingValue: string;
  collectionHeading: string;
  collectionSubheading: string;
  searchPlaceholder: string;
  filterAll: string;
  filterTimepieces: string;
  filterFragrance: string;
  filterEyewear: string;
  filterLeather: string;
  filterAudio: string;
  liveSyncConnected: string;
  liveSyncConnecting: string;
  enablePushAlerts: string;
  pushAlertsEnabled: string;
  notificationsLabel: string;
  inStockLabel: string;
  lowStockPrefix: string;
  soldOutLabel: string;
  addToBag: string;
  quickView: string;
  restockDemo: string;
  reviewsHeading: string;
  reviewsSubheading: string;
  writeReview: string;
  verifiedBuyer: string;
  allRatings: string;
  submitReview: string;
  trackHeading: string;
  trackSubheading: string;
  orderCodePlaceholder: string;
  trackButton: string;
  advanceMilestone: string;
  contactHeading: string;
  contactSubheading: string;
  callConcierge: string;
  emailConcierge: string;
  sendInquiry: string;
  checkoutTitle: string;
  emptyBag: string;
  promoPlaceholder: string;
  applyPromo: string;
  subtotalLabel: string;
  discountLabel: string;
  shippingLabel: string;
  freeShipping: string;
  totalLabel: string;
  proceedCheckout: string;
  payNow: string;
  secureGatewayBadge: string;
  footerRights: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    dir: 'ltr',
    langName: 'English',
    promoRibbon: 'Limited Atelier Offer · Use code VELORA15 for 15% off orders above $200',
    applyCode: 'Apply Code',
    navCollection: 'Collection',
    navReviews: 'Reviews',
    navTrack: 'Track Order',
    navContact: 'Contact',
    bagButton: 'Bag',
    heroEyebrow: 'Midnight Sapphire & Alabaster Atelier',
    heroTitle: 'Luminous craft built to catch every light.',
    heroSubtitle:
      'Discover precision timepieces, faceted cobalt extrait, architectural eyewear, and fine leather—backed by live stock synchronization and encrypted checkout.',
    heroPrimaryCta: 'Explore Collection',
    heroSecondaryCta: 'Track Live Order',
    kpiDispatchLabel: 'Priority Dispatch',
    kpiDispatchValue: 'Insured 24h',
    kpiPaymentLabel: 'Gateway Security',
    kpiPaymentValue: '256-Bit TLS',
    kpiStockLabel: 'Inventory Engine',
    kpiStockValue: 'Live Sync',
    kpiRatingLabel: 'Client Satisfaction',
    kpiRatingValue: '4.9 / 5.0',
    collectionHeading: 'The Sapphire Collection',
    collectionSubheading: 'Real-time atelier inventory updated across every shopper session.',
    searchPlaceholder: 'Search timepieces, fragrance, eyewear...',
    filterAll: 'All',
    filterTimepieces: 'Timepieces',
    filterFragrance: 'Fragrance',
    filterEyewear: 'Eyewear',
    filterLeather: 'Leather',
    filterAudio: 'Audio',
    liveSyncConnected: 'Live Stock Connected',
    liveSyncConnecting: 'Syncing Inventory...',
    enablePushAlerts: 'Enable Promo Alerts',
    pushAlertsEnabled: 'Push Alerts Active',
    notificationsLabel: 'Alerts',
    inStockLabel: 'In Stock',
    lowStockPrefix: 'Only',
    soldOutLabel: 'Sold Out',
    addToBag: 'Add to Bag',
    quickView: 'Inspect',
    restockDemo: 'Restock +5',
    reviewsHeading: 'Verified Client Reviews',
    reviewsSubheading: 'Authentic ratings from collectors and patrons across four continents.',
    writeReview: 'Write a Review',
    verifiedBuyer: 'Verified Purchase',
    allRatings: 'All Ratings',
    submitReview: 'Publish Review',
    trackHeading: 'Live Order & Courier Telemetry',
    trackSubheading: 'Receive instant milestone notifications from payment authorization to doorstep arrival.',
    orderCodePlaceholder: 'Enter Order ID (e.g. VLR-1041)',
    trackButton: 'Locate Order',
    advanceMilestone: 'Simulate Next Courier Update',
    contactHeading: 'Private Client Concierge',
    contactSubheading: 'Direct atelier support for bespoke sizing, gift engraving, and priority courier dispatch.',
    callConcierge: 'Direct Telephone',
    emailConcierge: 'Atelier Concierge Mail',
    sendInquiry: 'Send Concierge Inquiry',
    checkoutTitle: 'Bag & Secure Payment Gateway',
    emptyBag: 'Your Velora bag is empty. Select a piece from the collection to begin.',
    promoPlaceholder: 'Promo code (VELORA15)',
    applyPromo: 'Apply',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Promo Savings',
    shippingLabel: 'Insured Shipping',
    freeShipping: 'Complimentary',
    totalLabel: 'Total Due',
    proceedCheckout: 'Proceed to Secure Gateway',
    payNow: 'Authorize & Place Order',
    secureGatewayBadge: 'Encrypted Payment Gateway · Real-Time Stock Lock',
    footerRights: 'Velora Luxury Atelier. All rights reserved.',
  },
  ur: {
    dir: 'rtl',
    langName: 'اردو',
    promoRibbon: 'محدود پیشکش · $200 سے زائد آرڈر پر %15 رعایت کے لیے VELORA15 استعمال کریں',
    applyCode: 'کوڈ لگائیں',
    navCollection: 'مجموعہ',
    navReviews: 'جائزے',
    navTrack: 'آرڈر ٹریک',
    navContact: 'رابطہ',
    bagButton: 'بیگ',
    heroEyebrow: 'مڈنائٹ سیفائر اور سفید مرمر ایٹیلیئر',
    heroTitle: 'چمکتی ہوئی نفاست جو ہر نظر کو بھا جائے۔',
    heroSubtitle:
      'نفیس گھڑیاں، نیلم عطر، جدید چشمے اور عمدہ چمڑے کی مصنوعات—لائیو اسٹاک ٹریکنگ اور محفوظ پیمنٹ گیٹ وے کے ساتھ۔',
    heroPrimaryCta: 'مجموعہ دیکھیں',
    heroSecondaryCta: 'آرڈر ٹریک کریں',
    kpiDispatchLabel: 'فوری ترسیل',
    kpiDispatchValue: '24 گھنٹے انشورڈ',
    kpiPaymentLabel: 'ادائیگی تحفظ',
    kpiPaymentValue: '256-Bit انکرپٹڈ',
    kpiStockLabel: 'انوینٹری نظام',
    kpiStockValue: 'لائیو سنک',
    kpiRatingLabel: 'صارف اطمینان',
    kpiRatingValue: '4.9 / 5.0',
    collectionHeading: 'سیفائر کلیکشن',
    collectionSubheading: 'ہر خریدار کے لیے فوری اپڈیٹ ہونے والا ریئل ٹائم اسٹاک۔',
    searchPlaceholder: 'گھڑیاں، پرفیوم، چشمے تلاش کریں...',
    filterAll: 'تمام',
    filterTimepieces: 'گھڑیاں',
    filterFragrance: 'پرفیوم',
    filterEyewear: 'چشمے',
    filterLeather: 'چمڑا',
    filterAudio: 'آڈیو',
    liveSyncConnected: 'لائیو اسٹاک منسلک',
    liveSyncConnecting: 'اسٹاک سنک ہو رہا ہے...',
    enablePushAlerts: 'پرومو الرٹس آن کریں',
    pushAlertsEnabled: 'پش الرٹس فعال ہیں',
    notificationsLabel: 'اطلاعات',
    inStockLabel: 'دستیاب',
    lowStockPrefix: 'صرف',
    soldOutLabel: 'ختم ہو گیا',
    addToBag: 'بیگ میں شامل کریں',
    quickView: 'تفصیل',
    restockDemo: 'اسٹاک +5',
    reviewsHeading: 'تصدیق شدہ صارفین کے جائزے',
    reviewsSubheading: 'دنیا بھر کے خریداروں کی حقیقی آراء اور اسٹار ریٹنگز۔',
    writeReview: 'جائزہ لکھیں',
    verifiedBuyer: 'تصدیق شدہ خریدار',
    allRatings: 'تمام ریٹنگز',
    submitReview: 'جائزہ شائع کریں',
    trackHeading: 'لائیو آرڈر اور کوریئر اسٹیٹس',
    trackSubheading: 'ادائیگی کی تصدیق سے لے کر گھر پہنچنے تک ہر مرحلے کی فوری اطلاع پائیں۔',
    orderCodePlaceholder: 'آرڈر نمبر درج کریں (مثال VLR-1041)',
    trackButton: 'آرڈر تلاش کریں',
    advanceMilestone: 'اگلا کوریئر مرحلہ دکھائیں',
    contactHeading: 'پرائیویٹ کلائنٹ کنسیرج',
    contactSubheading: 'خصوصی سائزنگ، گفٹ پیکنگ اور فوری ڈسپیچ کے لیے براہ راست رابطہ کریں۔',
    callConcierge: 'براہ راست فون',
    emailConcierge: 'ای میل سپورٹ',
    sendInquiry: 'پیغام بھیجیں',
    checkoutTitle: 'بیگ اور محفوظ پیمنٹ گیٹ وے',
    emptyBag: 'آپ کا ویلورا بیگ خالی ہے۔ خریداری کے لیے کوئی پروڈکٹ منتخب کریں۔',
    promoPlaceholder: 'پرومو کوڈ (VELORA15)',
    applyPromo: 'لاگو کریں',
    subtotalLabel: 'ذیلی کل',
    discountLabel: 'پرومو رعایت',
    shippingLabel: 'محفوظ ترسیل',
    freeShipping: 'مفت',
    totalLabel: 'کل واجب الادا',
    proceedCheckout: 'محفوظ ادائیگی پر جائیں',
    payNow: 'ادائیگی کی تصدیق کریں',
    secureGatewayBadge: 'محفوظ پیمنٹ گیٹ وے · لائیو اسٹاک لاک',
    footerRights: 'ویلورا لگژری ایٹیلیئر۔ جملہ حقوق محفوظ ہیں۔',
  },
  ar: {
    dir: 'rtl',
    langName: 'العربية',
    promoRibbon: 'عرض حصري · استخدم الرمز VELORA15 لخصم 15% على الطلبات فوق $200',
    applyCode: 'تطبيق الرمز',
    navCollection: 'المجموعة',
    navReviews: 'التقييمات',
    navTrack: 'تتبع الطلب',
    navContact: 'تواصل معنا',
    bagButton: 'الحقيبة',
    heroEyebrow: 'أتيليه الياقوت الأزرق والرخام الأبيض',
    heroTitle: 'فخامة متألقة تعكس الضوء في كل تفصيل.',
    heroSubtitle:
      'اكتشف ساعات دقيقة وعطور الياقوت ونظارات معمارية ومنتجات جلدية فاخرة مع تتبع فوري للمخزون وبوابة دفع مشفرة.',
    heroPrimaryCta: 'تصفح المجموعة',
    heroSecondaryCta: 'تتبع طلبك',
    kpiDispatchLabel: 'شحن أولوي',
    kpiDispatchValue: 'مؤمّن 24 ساعة',
    kpiPaymentLabel: 'أمان الدفع',
    kpiPaymentValue: 'تشفير 256-Bit',
    kpiStockLabel: 'نظام المخزون',
    kpiStockValue: 'مزامنة فورية',
    kpiRatingLabel: 'رضا العملاء',
    kpiRatingValue: '4.9 / 5.0',
    collectionHeading: 'مجموعة الياقوت',
    collectionSubheading: 'مخزون مباشر يتحدث لحظياً لجميع المتسوقين.',
    searchPlaceholder: 'ابحث عن الساعات، العطور، النظارات...',
    filterAll: 'الكل',
    filterTimepieces: 'الساعات',
    filterFragrance: 'العطور',
    filterEyewear: 'النظارات',
    filterLeather: 'الجلديات',
    filterAudio: 'الصوتيات',
    liveSyncConnected: 'المخزون المباشر متصل',
    liveSyncConnecting: 'جاري مزامنة المخزون...',
    enablePushAlerts: 'تفعيل تنبيهات العروض',
    pushAlertsEnabled: 'التنبيهات الفورية مفعلة',
    notificationsLabel: 'الإشعارات',
    inStockLabel: 'متوفر',
    lowStockPrefix: 'بقي فقط',
    soldOutLabel: 'نفذت الكمية',
    addToBag: 'أضف إلى الحقيبة',
    quickView: 'معاينة',
    restockDemo: 'تزويد +5',
    reviewsHeading: 'تقييمات العملاء الموثقة',
    reviewsSubheading: 'آراء حقيقية وتقييمات النجوم من عملائنا حول العالم.',
    writeReview: 'أضف تقييمك',
    verifiedBuyer: 'شراء موثق',
    allRatings: 'كل التقييمات',
    submitReview: 'نشر التقييم',
    trackHeading: 'تتبع حالة الطلب المباشر',
    trackSubheading: 'احصل على إشعارات فورية من لحظة الدفع حتى التسليم.',
    orderCodePlaceholder: 'أدخل رقم الطلب (مثال VLR-1041)',
    trackButton: 'تتبع الآن',
    advanceMilestone: 'محاكاة التحديث التالي للشحن',
    contactHeading: 'خدمة العملاء الخاصة',
    contactSubheading: 'دعم مباشر للتغليف الفاخر والاستفسارات والشحن السريع.',
    callConcierge: 'الهاتف المباشر',
    emailConcierge: 'البريد الإلكتروني',
    sendInquiry: 'إرسال الاستفسار',
    checkoutTitle: 'الحقيبة وبوابة الدفع الآمنة',
    emptyBag: 'حقيبة فيلورا فارغة حالياً. اختر قطعة من المجموعة للبدء.',
    promoPlaceholder: 'رمز الخصم (VELORA15)',
    applyPromo: 'تطبيق',
    subtotalLabel: 'المجموع الفرعي',
    discountLabel: 'الخصم الترويجي',
    shippingLabel: 'الشحن المؤمّن',
    freeShipping: 'مجاني',
    totalLabel: 'الإجمالي المستحق',
    proceedCheckout: 'المتابعة للدفع الآمن',
    payNow: 'تأكيد الدفع وإتمام الطلب',
    secureGatewayBadge: 'بوابة دفع مشفرة · حجز فوري للمخزون',
    footerRights: 'فيلورا أتيليه. جميع الحقوق محفوظة.',
  },
  fr: {
    dir: 'ltr',
    langName: 'Français',
    promoRibbon: 'Privilège Atelier · Code VELORA15 pour -15% dès $200 d’achat',
    applyCode: 'Appliquer',
    navCollection: 'Collection',
    navReviews: 'Avis',
    navTrack: 'Suivi',
    navContact: 'Contact',
    bagButton: 'Panier',
    heroEyebrow: 'Atelier Saphir & Albâtre',
    heroTitle: 'Un éclat architectural pensé pour chaque instant.',
    heroSubtitle:
      'Garde-temps de précision, extraits de parfum cobalt, lunettes titane et maroquinerie fine avec stock en direct et paiement sécurisé.',
    heroPrimaryCta: 'Découvrir la Collection',
    heroSecondaryCta: 'Suivre une Commande',
    kpiDispatchLabel: 'Expédition Prioritaire',
    kpiDispatchValue: 'Assurée 24h',
    kpiPaymentLabel: 'Sécurité Paiement',
    kpiPaymentValue: 'TLS 256-Bit',
    kpiStockLabel: 'Inventaire Temps Réel',
    kpiStockValue: 'Synchro Live',
    kpiRatingLabel: 'Satisfaction Client',
    kpiRatingValue: '4.9 / 5.0',
    collectionHeading: 'La Collection Saphir',
    collectionSubheading: 'Inventaire d’atelier synchronisé en temps réel pour chaque visiteur.',
    searchPlaceholder: 'Rechercher montres, parfums, lunettes...',
    filterAll: 'Tout',
    filterTimepieces: 'Horlogerie',
    filterFragrance: 'Parfums',
    filterEyewear: 'Optique',
    filterLeather: 'Cuir',
    filterAudio: 'Audio',
    liveSyncConnected: 'Stock en Direct Actif',
    liveSyncConnecting: 'Synchronisation...',
    enablePushAlerts: 'Activer Alertes Promo',
    pushAlertsEnabled: 'Alertes Push Actives',
    notificationsLabel: 'Alertes',
    inStockLabel: 'En Stock',
    lowStockPrefix: 'Plus que',
    soldOutLabel: 'Épuisé',
    addToBag: 'Ajouter au Panier',
    quickView: 'Voir',
    restockDemo: 'Réassort +5',
    reviewsHeading: 'Avis Clients Vérifiés',
    reviewsSubheading: 'Notes et témoignages authentiques de nos collectionneurs.',
    writeReview: 'Rédiger un Avis',
    verifiedBuyer: 'Achat Vérifié',
    allRatings: 'Toutes Notes',
    submitReview: 'Publier l’Avis',
    trackHeading: 'Suivi de Commande en Direct',
    trackSubheading: 'Recevez chaque étape de livraison en temps réel jusqu’à réception.',
    orderCodePlaceholder: 'Code commande (ex. VLR-1041)',
    trackButton: 'Localiser',
    advanceMilestone: 'Simuler Étape Suivante',
    contactHeading: 'Conciergerie Privée',
    contactSubheading: 'Accompagnement sur mesure pour gravure, coffrets cadeaux et livraison express.',
    callConcierge: 'Ligne Directe',
    emailConcierge: 'Courriel Conciergerie',
    sendInquiry: 'Envoyer la Demande',
    checkoutTitle: 'Panier & Passerelle Sécurisée',
    emptyBag: 'Votre panier Velora est vide. Ajoutez une pièce pour commencer.',
    promoPlaceholder: 'Code promo (VELORA15)',
    applyPromo: 'Valider',
    subtotalLabel: 'Sous-total',
    discountLabel: 'Remise Promo',
    shippingLabel: 'Livraison Assurée',
    freeShipping: 'Offerte',
    totalLabel: 'Total TTC',
    proceedCheckout: 'Passer au Paiement',
    payNow: 'Valider et Payer',
    secureGatewayBadge: 'Passerelle Chiffrée · Réservation Stock Direct',
    footerRights: 'Velora Luxury Atelier. Tous droits réservés.',
  },
};
