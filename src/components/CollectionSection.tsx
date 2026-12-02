import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  Eye,
  Globe,
  PackageCheck,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {LanguageCode, Product, ProductCategory} from '../types';
import {VaultCardArtwork} from './VaultCardArtwork';

const LANGUAGES: Array<{code: LanguageCode; label: string}> = [
  {code: 'en', label: 'EN'},
  {code: 'ur', label: 'اردو'},
  {code: 'ar', label: 'العربية'},
  {code: 'fr', label: 'FR'},
];

export function CollectionSection() {
  const {
    t,
    lang,
    setLang,
    products,
    loading,
    wsConnected,
    unreadCount,
    setNotificationsOpen,
    browserPushEnabled,
    requestBrowserPush,
    addToCart,
    setInspectedProduct,
    restockProduct,
  } = useStore();

  const [category, setCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [addedFeedback, setAddedFeedback] = useState<Record<string, boolean>>({});
  const [stockWarning, setStockWarning] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const categories: Array<{id: ProductCategory; label: string}> = [
    {id: 'all', label: t.filterAll},
    {id: 'timepieces', label: t.filterTimepieces},
    {id: 'fragrance', label: t.filterFragrance},
    {id: 'eyewear', label: t.filterEyewear},
    {id: 'leather', label: t.filterLeather},
    {id: 'audio', label: t.filterAudio},
  ];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = category === 'all' || p.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, category, searchQuery]);

  const handleAdd = (product: Product) => {
    const variantId = selectedVariants[product.id] || product.variants[0]?.id || 'default';
    const variantLabel =
      product.variants.find((v) => v.id === variantId)?.label ||
      product.variants[0]?.label ||
      'Standard';

    const ok = addToCart(product, variantId, variantLabel, 1);
    if (ok) {
      setAddedFeedback((prev) => ({...prev, [product.id]: true}));
      window.setTimeout(() => {
        setAddedFeedback((prev) => ({...prev, [product.id]: false}));
      }, 1100);
    } else {
      setStockWarning((prev) => ({...prev, [product.id]: true}));
      window.setTimeout(() => {
        setStockWarning((prev) => ({...prev, [product.id]: false}));
      }, 1500);
    }
  };

  return (
    <section id="collection" className="bg-white py-14 sm:py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Storefront Utility Bar: Multi-Language, Real-Time Inventory Telemetry, Push Alerts */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-4">
            {/* Multi-Language Switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F8FAFC] border border-slate-200"
            >
              <span className="px-2 text-slate-500" aria-hidden="true">
                <Globe className="w-3.5 h-3.5" />
              </span>
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === item.code
                      ? 'bg-[#061128] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#061128]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Real WebSocket Live Inventory Sync Indicator */}
            <div className="inline-flex items-center gap-2 text-xs text-slate-600 font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  wsConnected ? 'bg-[#1D4ED8]' : 'bg-amber-500'
                }`}
                aria-hidden="true"
              />
              <span>{wsConnected ? t.liveSyncConnected : t.liveSyncConnecting}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={requestBrowserPush}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                browserPushEnabled
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                  : 'bg-white text-[#061128] border-slate-200 hover:border-[#1D4ED8]'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>{browserPushEnabled ? t.pushAlertsEnabled : t.enablePushAlerts}</span>
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t.notificationsLabel}</span>
              {unreadCount > 0 && (
                <span className="font-mono-tabular bg-[#1D4ED8] text-white px-1.5 py-0.5 rounded text-[11px] leading-none">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Section Header + Search + Category Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#061128] tracking-tight [text-wrap:balance]">
              {t.collectionHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl">
              {t.collectionSubheading}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full sm:w-64 ps-9 pe-3 py-2 text-sm rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#061128] placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
              />
            </div>

            <div
              role="tablist"
              aria-label="Product categories"
              className="flex items-center gap-1 p-1 rounded-lg bg-[#F8FAFC] border border-slate-200 overflow-x-auto"
            >
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.id)}
                    className={`relative px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-white' : 'text-slate-600 hover:text-[#061128]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="categoryActiveBg"
                        transition={{type: 'spring', stiffness: 420, damping: 32}}
                        className="absolute inset-0 bg-[#061128] rounded-md"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {Array.from({length: 6}).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-slate-200 rounded" />
                  <div className="h-5 w-2/3 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-slate-200 bg-[#F8FAFC]">
            <p className="text-base font-medium text-[#061128]">
              No pieces matched your search or category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#061128] rounded-lg hover:bg-[#0B1F44] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const activeVariantId =
                  selectedVariants[product.id] || product.variants[0]?.id || 'default';
                const isSoldOut = product.stock <= 0;
                const isLowStock = !isSoldOut && product.stock <= product.lowStockThreshold;
                const justAdded = Boolean(addedFeedback[product.id]);
                const hitCap = Boolean(stockWarning[product.id]);
                const imgFailed = Boolean(brokenImages[product.id]);

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{opacity: 0, y: 14}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, scale: 0.97}}
                    transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
                    className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(6,17,40,0.08)]"
                  >
                    {/* Uniform 4:3 Studio Visual Frame */}
                    <div
                      onClick={() => setInspectedProduct(product)}
                      className="relative aspect-[4/3] w-full bg-[#F8FAFC] overflow-hidden cursor-pointer border-b border-slate-100"
                    >
                      {product.isSvgShowcase ? (
                        <VaultCardArtwork />
                      ) : imgFailed ? (
                        <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#061128] to-[#1E3A8A] text-white p-6 text-center">
                          <PackageCheck className="w-8 h-8 text-[#93C5FD] mb-2" />
                          <span className="font-display text-xl font-semibold">
                            {product.name}
                          </span>
                          <span className="text-xs text-slate-300 mt-1">{product.sku}</span>
                        </div>
                      ) : (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({...prev, [product.id]: true}))
                          }
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedProduct(product);
                        }}
                        className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/95 text-[#061128] text-xs font-semibold shadow-sm border border-slate-200/80 hover:bg-[#061128] hover:text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.quickView}</span>
                      </button>
                    </div>

                    {/* Card Content: Identical Field Order Across Grid */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        {/* Unboxed Metadata Line (Zero Pills) */}
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="font-mono-tabular uppercase tracking-wider">
                            {product.sku} · {product.category}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#061128]">
                            <Star className="w-3.5 h-3.5 fill-[#1D4ED8] text-[#1D4ED8]" />
                            <span className="font-mono-tabular">{product.ratingAvg.toFixed(1)}</span>
                            <span className="text-slate-400">({product.reviewCount})</span>
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-semibold text-[#061128] leading-snug">
                          {product.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 truncate">
                          {product.subtitle}
                        </p>
                      </div>

                      {/* Variants + Price + Real-Time Stock + CTA */}
                      <div className="space-y-3 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            {product.variants.map((variant) => {
                              const selected = activeVariantId === variant.id;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  title={variant.label}
                                  aria-label={`Select ${variant.label}`}
                                  onClick={() =>
                                    setSelectedVariants((prev) => ({
                                      ...prev,
                                      [product.id]: variant.id,
                                    }))
                                  }
                                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                                    selected
                                      ? 'ring-2 ring-[#1D4ED8] ring-offset-2 scale-105'
                                      : 'border border-slate-300 hover:scale-105'
                                  }`}
                                  style={{backgroundColor: variant.swatchHex}}
                                />
                              );
                            })}
                          </div>

                          {/* Real-Time Stock Status (Paired Icon + Explicit Text) */}
                          <div className="text-xs font-medium flex items-center gap-1.5">
                            {isSoldOut ? (
                              <span className="inline-flex items-center gap-1 text-rose-700">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>{t.soldOutLabel}</span>
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-mono-tabular">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>
                                  {t.lowStockPrefix} {product.stock}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#061128] font-mono-tabular">
                                <PackageCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                                <span>
                                  {product.stock} {t.inStockLabel}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-[#061128] font-mono-tabular">
                              ${product.price.toLocaleString()}
                            </span>
                            {product.compareAtPrice && (
                              <span className="text-xs text-slate-400 line-through font-mono-tabular">
                                ${product.compareAtPrice.toLocaleString()}
                              </span>
                            )}
                          </div>

                          {isSoldOut ? (
                            <button
                              type="button"
                              onClick={() => restockProduct(product.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-[#061128] text-[#061128] hover:bg-[#061128] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>{t.restockDemo}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAdd(product)}
                              className={`velora-shimmer inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all active:scale-[0.98] cursor-pointer ${
                                justAdded
                                  ? 'bg-[#1D4ED8] text-white'
                                  : hitCap
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-[#061128] text-white hover:bg-[#0B1F44]'
                              }`}
                            >
                              {justAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Added</span>
                                </>
                              ) : hitCap ? (
                                <span>Max Stock in Bag</span>
                              ) : (
                                <>
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>{t.addToBag}</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
