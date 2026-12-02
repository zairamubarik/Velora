import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {Order, PaymentMethod} from '../types';
import {VaultCardArtwork} from './VaultCardArtwork';

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function DrawersAndModals() {
  const {
    t,
    products,
    promos,
    cart,
    cartSubtotal,
    appliedPromo,
    promoError,
    applyPromoCode,
    clearPromoCode,
    addToCart,
    updateCartQty,
    removeFromCart,
    bagOpen,
    setBagOpen,
    notificationsOpen,
    setNotificationsOpen,
    inspectedProduct,
    setInspectedProduct,
    notifications,
    markAllNotificationsRead,
    activeToast,
    dismissToast,
    browserPushEnabled,
    requestBrowserPush,
    submitCheckout,
    triggerPromoBroadcast,
    setTrackedOrderId,
  } = useStore();

  // Quick-view modal local state
  const [inspectVariantId, setInspectVariantId] = useState<string>('');
  const [inspectQty, setInspectQty] = useState(1);

  // Checkout drawer state
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'payment' | 'receipt'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletAccount, setWalletAccount] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const discountAmount = appliedPromo
    ? Math.round((cartSubtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingFee = cartSubtotal === 0 ? 0 : discountedSubtotal >= 250 ? 0 : 18;
  const totalDue = discountedSubtotal + shippingFee;

  const detectedCardBrand = useMemo(() => {
    const clean = cardNumber.replace(/\D/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (clean.startsWith('5')) return 'Mastercard';
    if (clean.startsWith('3')) return 'Amex';
    return 'Card';
  }, [cardNumber]);

  const handleCloseBag = () => {
    setBagOpen(false);
    if (checkoutStep === 'receipt') {
      setCheckoutStep('bag');
      setCompletedOrder(null);
    }
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setProcessingPayment(true);
    try {
      const order = await submitCheckout({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        paymentMethod,
        cardNumber,
        cardExpiry,
        cardCvv,
        walletAccount,
        promoCode: appliedPromo?.code,
      });
      setCompletedOrder(order);
      setCheckoutStep('receipt');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to authorize transaction.',
      );
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleApplyPromoFromAlert = (code: string) => {
    applyPromoCode(code);
    setPromoInput(code);
    setNotificationsOpen(false);
    setBagOpen(true);
    setCheckoutStep('bag');
    dismissToast();
  };

  return (
    <>
      {/* 1. Product Quick-View Modal */}
      <AnimatePresence>
        {inspectedProduct && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#040B1B]/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setInspectedProduct(null)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.96, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.96, y: 12}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-[#F8FAFC] aspect-[4/3] md:aspect-auto md:h-full relative border-b md:border-b-0 md:border-e border-slate-200">
                {inspectedProduct.isSvgShowcase ? (
                  <VaultCardArtwork />
                ) : (
                  <img
                    src={inspectedProduct.imageUrl}
                    alt={inspectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono-tabular text-slate-500 uppercase">
                        {inspectedProduct.sku} · {inspectedProduct.category}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#061128] mt-1">
                        {inspectedProduct.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedProduct(null)}
                      aria-label="Close product preview"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#061128] hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-2xl font-bold font-mono-tabular text-[#061128]">
                      ${inspectedProduct.price.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#061128]">
                      <Star className="w-3.5 h-3.5 fill-[#1D4ED8] text-[#1D4ED8]" />
                      <span className="font-mono-tabular">
                        {inspectedProduct.ratingAvg.toFixed(1)}
                      </span>
                      <span className="text-slate-500">
                        ({inspectedProduct.reviewCount} reviews)
                      </span>
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mt-4">
                    {inspectedProduct.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                    {inspectedProduct.specs.map((spec) => (
                      <li key={spec} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Variant Selector */}
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-xs font-semibold text-[#061128] mb-2">Select Finish</p>
                    <div className="flex flex-wrap gap-2">
                      {inspectedProduct.variants.map((variant) => {
                        const selectedId =
                          inspectVariantId || inspectedProduct.variants[0]?.id;
                        const active = selectedId === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setInspectVariantId(variant.id)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#061128] text-white border-[#061128]'
                                : 'bg-white text-[#061128] border-slate-200 hover:border-[#1D4ED8]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/40"
                              style={{backgroundColor: variant.swatchHex}}
                            />
                            <span>{variant.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Purchase Module */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#061128]">
                      <PackageCheck className="w-4 h-4 text-[#1D4ED8]" />
                      <span>
                        Live Atelier Stock:{' '}
                        <strong className="font-mono-tabular">
                          {inspectedProduct.stock}
                        </strong>
                      </span>
                    </span>
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setInspectQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="p-2 text-slate-600 hover:text-[#061128] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono-tabular font-semibold">
                        {inspectQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setInspectQty((q) => Math.min(inspectedProduct.stock, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="p-2 text-slate-600 hover:text-[#061128] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={inspectedProduct.stock <= 0}
                    onClick={() => {
                      const chosenVariant =
                        inspectedProduct.variants.find(
                          (v) => v.id === inspectVariantId,
                        ) || inspectedProduct.variants[0];
                      addToCart(
                        inspectedProduct,
                        chosenVariant.id,
                        chosenVariant.label,
                        inspectQty,
                      );
                      setInspectQty(1);
                      setInspectedProduct(null);
                      setBagOpen(true);
                    }}
                    className="velora-shimmer w-full py-3 rounded-lg text-sm font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {inspectedProduct.stock <= 0
                      ? t.soldOutLabel
                      : `${t.addToBag} · $${(
                          inspectedProduct.price * inspectQty
                        ).toLocaleString()}`}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Slide-Over Bag & Secure Payment Gateway Drawer */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#040B1B]/65 backdrop-blur-sm flex justify-end"
            onClick={handleCloseBag}
          >
            <motion.aside
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', damping: 30, stiffness: 320}}
              onClick={(e) => e.stopPropagation()}
              aria-label={t.checkoutTitle}
              className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-s border-slate-200"
            >
              {/* Drawer Header */}
              <div className="px-6 py-5 bg-[#061128] text-white flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold">{t.checkoutTitle}</h2>
                  <p className="text-xs text-[#93C5FD] flex items-center gap-1.5 mt-0.5">
                    <Lock className="w-3 h-3" />
                    <span>{t.secureGatewayBadge}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseBag}
                  aria-label="Close bag"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {checkoutStep === 'receipt' && completedOrder ? (
                  <div className="space-y-6 py-4">
                    <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-6 text-center space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-[#1D4ED8] mx-auto" />
                      <h3 className="font-display text-2xl font-semibold text-[#061128]">
                        Order {completedOrder.id} Confirmed
                      </h3>
                      <p className="text-xs text-slate-600">
                        Transaction Token:{' '}
                        <span className="font-mono-tabular font-semibold text-[#061128]">
                          {completedOrder.transactionToken}
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Customer</span>
                        <span className="font-medium text-[#061128]">
                          {completedOrder.customerName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Destination</span>
                        <span className="font-medium text-[#061128] text-end">
                          {completedOrder.shippingAddress}, {completedOrder.city}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Total Paid</span>
                        <span className="font-mono-tabular font-bold text-[#061128]">
                          ${completedOrder.total.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Live courier telemetry is now active for{' '}
                      <strong className="font-mono-tabular">{completedOrder.id}</strong>.
                      Real-time milestone notifications will arrive automatically.
                    </p>

                    <div className="flex flex-col gap-3">
                      <a
                        href="#track-order"
                        onClick={() => {
                          setTrackedOrderId(completedOrder.id);
                          handleCloseBag();
                        }}
                        className="velora-shimmer w-full py-3 rounded-lg bg-[#061128] text-white text-sm font-semibold text-center hover:bg-[#0B1F44] transition-colors"
                      >
                        Track Live Order Progress
                      </a>
                      <button
                        type="button"
                        onClick={handleCloseBag}
                        className="w-full py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#061128] hover:bg-slate-50 cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="py-16 text-center space-y-4">
                    <p className="text-sm text-slate-600">{t.emptyBag}</p>
                    <button
                      type="button"
                      onClick={handleCloseBag}
                      className="px-5 py-2.5 rounded-lg bg-[#061128] text-white text-xs font-semibold hover:bg-[#0B1F44] cursor-pointer"
                    >
                      {t.heroPrimaryCta}
                    </button>
                  </div>
                ) : checkoutStep === 'bag' ? (
                  <>
                    {/* Bag Items */}
                    <div className="space-y-4">
                      {cart.map((item) => {
                        const product = products.find((p) => p.id === item.productId);
                        if (!product) return null;
                        return (
                          <div
                            key={`${item.productId}-${item.variantId}`}
                            className="flex gap-4 pb-4 border-b border-slate-100"
                          >
                            <div className="w-20 h-20 rounded-lg bg-[#F8FAFC] border border-slate-200 overflow-hidden shrink-0">
                              {product.isSvgShowcase ? (
                                <div className="w-full h-full bg-[#061128] flex items-center justify-center text-[10px] font-display text-white text-center p-1">
                                  VELORA PASS
                                </div>
                              ) : (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold text-[#061128] truncate">
                                  {product.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeFromCart(item.productId, item.variantId)
                                  }
                                  aria-label={`Remove ${product.name}`}
                                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-xs text-slate-500">{item.variantLabel}</p>

                              <div className="flex items-center justify-between mt-3">
                                <div className="inline-flex items-center border border-slate-200 rounded-md">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQty(item.productId, item.variantId, -1)
                                    }
                                    aria-label="Decrease quantity"
                                    className="p-1.5 text-slate-600 hover:text-[#061128] cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2.5 text-xs font-mono-tabular font-semibold">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQty(item.productId, item.variantId, 1)
                                    }
                                    aria-label="Increase quantity"
                                    className="p-1.5 text-slate-600 hover:text-[#061128] cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                                <span className="text-sm font-mono-tabular font-bold text-[#061128]">
                                  ${(product.price * item.quantity).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Promo Code Input */}
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder={t.promoPlaceholder}
                          className="flex-1 px-3 py-2 text-xs font-mono-tabular uppercase rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                        />
                        <button
                          type="button"
                          onClick={() => applyPromoCode(promoInput)}
                          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] cursor-pointer"
                        >
                          {t.applyPromo}
                        </button>
                      </div>

                      {promoError && (
                        <p className="text-xs text-rose-700 font-medium">{promoError}</p>
                      )}

                      {appliedPromo && (
                        <div className="flex items-center justify-between text-xs text-[#1D4ED8] font-medium">
                          <span>
                            Applied {appliedPromo.code} ({appliedPromo.discountPercent}% off)
                          </span>
                          <button
                            type="button"
                            onClick={clearPromoCode}
                            className="underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {promos.map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => {
                              setPromoInput(p.code);
                              applyPromoCode(p.code);
                            }}
                            className="text-[11px] font-mono-tabular text-slate-600 hover:text-[#1D4ED8] underline underline-offset-4 cursor-pointer"
                          >
                            {p.code} (-{p.discountPercent}%)
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Secure Payment Gateway Form */
                  <form id="velora-checkout-form" onSubmit={handleCompletePayment} className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('bag')}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      &larr; Back to Bag Summary
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Zaira Mubarik"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+92 342 7533805"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Lahore / Karachi / Dubai"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Shipping Address
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Street, Suite / Apartment"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>

                    {/* Payment Method Selector */}
                    <div className="pt-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Payment Method
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          {id: 'card' as const, label: 'Card', icon: CreditCard},
                          {id: 'wallet' as const, label: 'Wallet', icon: Wallet},
                          {id: 'cod' as const, label: 'COD', icon: Truck},
                        ].map((m) => {
                          const Icon = m.icon;
                          const active = paymentMethod === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPaymentMethod(m.id)}
                              className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#061128] text-white border-[#061128]'
                                  : 'bg-white text-[#061128] border-slate-200 hover:border-[#1D4ED8]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{m.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#061128]">
                            Encrypted Card Authorization
                          </span>
                          <span className="font-mono-tabular text-[#1D4ED8] font-semibold">
                            {detectedCardBrand}
                          </span>
                        </div>
                        <div>
                          <input
                            type="text"
                            required
                            inputMode="numeric"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            placeholder="4242 4242 4242 4242"
                            className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            inputMode="numeric"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                            placeholder="MM/YY"
                            className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                          />
                          <input
                            type="password"
                            required
                            inputMode="numeric"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) =>
                              setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                            }
                            placeholder="CVV"
                            className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                          />
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'wallet' && (
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2">
                        <label className="block text-xs font-semibold text-[#061128]">
                          JazzCash / Easypaisa / Apple Pay Account
                        </label>
                        <input
                          type="text"
                          required
                          value={walletAccount}
                          onChange={(e) => setWalletAccount(e.target.value)}
                          placeholder="+92 342 7533805"
                          className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                    )}

                    {paymentMethod === 'cod' && (
                      <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 text-xs text-[#061128]">
                        Cash on Delivery selected. Verify your mobile number above—our courier will confirm prior to dispatch.
                      </div>
                    )}

                    {checkoutError && (
                      <p className="text-xs font-medium text-rose-700">{checkoutError}</p>
                    )}
                  </form>
                )}
              </div>

              {/* Drawer Footer Totals + Action */}
              {cart.length > 0 && checkoutStep !== 'receipt' && (
                <div className="p-6 border-t border-slate-200 bg-[#F8FAFC] space-y-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>{t.subtotalLabel}</span>
                      <span className="font-mono-tabular">${cartSubtotal.toLocaleString()}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-[#1D4ED8] font-medium">
                        <span>{t.discountLabel}</span>
                        <span className="font-mono-tabular">
                          -${discountAmount.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>{t.shippingLabel}</span>
                      <span className="font-mono-tabular">
                        {shippingFee === 0 ? t.freeShipping : `$${shippingFee}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-[#061128] pt-2 border-t border-slate-200">
                      <span>{t.totalLabel}</span>
                      <span className="font-mono-tabular">${totalDue.toLocaleString()}</span>
                    </div>
                  </div>

                  {checkoutStep === 'bag' ? (
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('payment')}
                      className="velora-shimmer w-full py-3 rounded-lg text-sm font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] transition-colors cursor-pointer"
                    >
                      {t.proceedCheckout}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="velora-checkout-form"
                      disabled={processingPayment}
                      className="velora-shimmer w-full py-3 rounded-lg text-sm font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {processingPayment
                          ? 'Authorizing Gateway...'
                          : `${t.payNow} · $${totalDue.toLocaleString()}`}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Live Notification & Promotional Push Center Drawer */}
      <AnimatePresence>
        {notificationsOpen && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#040B1B]/65 backdrop-blur-sm flex justify-end"
            onClick={() => setNotificationsOpen(false)}
          >
            <motion.aside
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', damping: 30, stiffness: 320}}
              onClick={(e) => e.stopPropagation()}
              aria-label="Live Notification Center"
              className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-s border-slate-200"
            >
              <div className="px-6 py-5 bg-[#061128] text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-5 h-5 text-[#93C5FD]" />
                  <h2 className="font-display text-2xl font-semibold">Live Alerts</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={requestBrowserPush}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white border border-slate-300 text-[#061128] hover:border-[#1D4ED8] cursor-pointer"
                >
                  <BellRing className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>
                    {browserPushEnabled ? t.pushAlertsEnabled : t.enablePushAlerts}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerPromoBroadcast()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
                    <span>Push Live Promo</span>
                  </button>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs text-slate-500 hover:text-[#061128] cursor-pointer"
                  >
                    Mark read
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {notifications.map((note) => (
                  <div
                    key={note.id}
                    className={`rounded-xl p-4 border ${
                      note.read
                        ? 'bg-white border-slate-200'
                        : 'bg-[#EFF6FF] border-[#BFDBFE]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-[#1D4ED8] uppercase tracking-wider">
                        {note.kind === 'order' ? 'Order Status' : 'Promotional Drop'}
                      </span>
                      <span className="font-mono-tabular">
                        {new Date(note.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#061128]">{note.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {note.message}
                    </p>

                    {note.promoCode && (
                      <button
                        type="button"
                        onClick={() => handleApplyPromoFromAlert(note.promoCode!)}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] cursor-pointer"
                      >
                        <Tag className="w-3 h-3" />
                        <span>Apply {note.promoCode}</span>
                      </button>
                    )}

                    {note.orderId && (
                      <a
                        href="#track-order"
                        onClick={() => {
                          setTrackedOrderId(note.orderId!);
                          setNotificationsOpen(false);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white border border-slate-300 text-[#061128] hover:border-[#1D4ED8]"
                      >
                        <Truck className="w-3 h-3 text-[#1D4ED8]" />
                        <span>Inspect {note.orderId}</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Non-Blocking Live Push Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 16, scale: 0.96}}
            transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
            className="fixed bottom-4 end-4 z-40 max-w-sm w-[calc(100%-2rem)] rounded-xl bg-[#061128] text-white p-4 shadow-[0_20px_50px_rgba(6,17,40,0.45)] border border-white/15"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                  {activeToast.kind === 'order' ? 'Live Order Update' : 'Velora Flash Offer'}
                </p>
                <h4 className="text-sm font-semibold text-white mt-0.5 truncate">
                  {activeToast.title}
                </h4>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  {activeToast.message}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  {activeToast.promoCode && (
                    <button
                      type="button"
                      onClick={() => handleApplyPromoFromAlert(activeToast.promoCode!)}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-[#061128] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Apply {activeToast.promoCode}
                    </button>
                  )}
                  {activeToast.orderId && (
                    <a
                      href="#track-order"
                      onClick={() => {
                        setTrackedOrderId(activeToast.orderId!);
                        dismissToast();
                      }}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-[#061128] hover:bg-[#EFF6FF]"
                    >
                      Track {activeToast.orderId}
                    </a>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-white p-1 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
