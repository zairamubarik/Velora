import React, {useMemo, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  Package,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {OrderStage} from '../types';

const STAGES: OrderStage[] = [
  'Confirmed',
  'Quality Verified',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
];

export function OrderTrackerAndContact() {
  const {
    t,
    recentOrders,
    trackedOrderId,
    setTrackedOrderId,
    lookupOrder,
    advanceOrderMilestone,
    sendContactInquiry,
  } = useStore();

  const [lookupInput, setLookupInput] = useState(trackedOrderId);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState(false);

  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactReceiptId, setContactReceiptId] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);

  const activeOrder = useMemo(() => {
    return (
      recentOrders.find((o) => o.id.toUpperCase() === trackedOrderId.toUpperCase()) ||
      recentOrders[0] ||
      null
    );
  }, [recentOrders, trackedOrderId]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    if (!lookupInput.trim()) return;
    try {
      await lookupOrder(lookupInput);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Order not found.');
    }
  };

  const handleAdvance = async () => {
    if (!activeOrder) return;
    setAdvancing(true);
    try {
      await advanceOrderMilestone(activeOrder.id);
    } finally {
      setAdvancing(false);
    }
  };

  const copyValue = async (text: string, kind: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'phone') {
        setCopiedPhone(true);
        window.setTimeout(() => setCopiedPhone(false), 1800);
      } else {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 1800);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSending(true);
    try {
      const res = await sendContactInquiry({
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        message: contactMessage,
      });
      setContactReceiptId(res.id);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <>
      {/* Live Order Status & Courier Telemetry Section */}
      <section id="track-order" className="bg-white py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#061128] tracking-tight [text-wrap:balance]">
                {t.trackHeading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl">
                {t.trackSubheading}
              </p>
            </div>

            <form onSubmit={handleLookup} className="flex items-center gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder={t.orderCodePlaceholder}
                  aria-label={t.orderCodePlaceholder}
                  className="w-full ps-9 pe-3 py-2.5 text-sm font-mono-tabular rounded-lg border border-slate-300 bg-[#F8FAFC] text-[#061128] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.trackButton}
              </button>
            </form>
          </div>

          {lookupError && (
            <p className="mb-4 text-xs font-medium text-rose-700">{lookupError}</p>
          )}

          {/* Quick recent order switcher */}
          {recentOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
              <span className="text-slate-500 font-medium">Recent Orders:</span>
              {recentOrders.slice(0, 5).map((ord) => {
                const selected = activeOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      setTrackedOrderId(ord.id);
                      setLookupInput(ord.id);
                    }}
                    className={`px-3 py-1.5 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#061128] text-white'
                        : 'bg-[#F8FAFC] text-[#061128] border border-slate-200 hover:border-[#1D4ED8]'
                    }`}
                  >
                    {ord.id} · {ord.status}
                  </button>
                );
              })}
            </div>
          )}

          {activeOrder && (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-1">
                    <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                      {activeOrder.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{activeOrder.transactionToken}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeOrder.customerName} ({activeOrder.city})
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#061128]">
                    Status: {activeOrder.status}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-mono-tabular font-bold text-[#061128]">
                    Total: ${activeOrder.total.toLocaleString()}
                  </span>
                  {activeOrder.status !== 'Delivered' && (
                    <button
                      type="button"
                      onClick={handleAdvance}
                      disabled={advancing}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white text-[#061128] border border-slate-300 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{advancing ? 'Updating...' : t.advanceMilestone}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 5-Stage Milestone Pipeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 py-6">
                {STAGES.map((stage, index) => {
                  const entry = activeOrder.timeline.find((tItem) => tItem.stage === stage);
                  const completed = Boolean(entry);
                  const isCurrent = activeOrder.status === stage;
                  return (
                    <div
                      key={stage}
                      className={`rounded-xl p-4 border transition-colors ${
                        isCurrent
                          ? 'bg-[#061128] text-white border-[#061128] shadow-md'
                          : completed
                            ? 'bg-white text-[#061128] border-slate-200'
                            : 'bg-white/50 text-slate-400 border-slate-200/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono-tabular text-xs opacity-75">
                          0{index + 1}
                        </span>
                        {completed ? (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              isCurrent ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                            }`}
                          />
                        ) : (
                          <Clock className="w-4 h-4 opacity-40" />
                        )}
                      </div>
                      <p className="text-sm font-semibold">{stage}</p>
                      {entry ? (
                        <>
                          <p
                            className={`text-xs mt-1.5 leading-relaxed ${
                              isCurrent ? 'text-slate-200' : 'text-slate-600'
                            }`}
                          >
                            {entry.note}
                          </p>
                          <p
                            className={`text-[11px] font-mono-tabular mt-2 ${
                              isCurrent ? 'text-[#93C5FD]' : 'text-slate-400'
                            }`}
                          >
                            {new Date(entry.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs mt-1.5 opacity-70">Awaiting courier scan</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Order Item Summary */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-4">
                  {activeOrder.items.map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span className="font-medium text-[#061128]">
                        {item.quantity}x {item.productName}
                      </span>
                      <span className="text-slate-400">({item.variantLabel})</span>
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 text-[#061128] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>
                    {activeOrder.paymentMethod === 'card' && activeOrder.cardLast4
                      ? `Card •••• ${activeOrder.cardLast4}`
                      : activeOrder.paymentMethod === 'wallet'
                        ? 'Digital Wallet Verified'
                        : 'Cash on Delivery'}
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Private Client Concierge & Direct Contact Section */}
      <section id="contact" className="bg-[#F8FAFC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#061128] tracking-tight [text-wrap:balance]">
                  {t.contactHeading}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">
                  {t.contactSubheading}
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#061128] text-white flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-medium">{t.callConcierge}</p>
                      <a
                        href="tel:+923427533805"
                        dir="ltr"
                        className="text-base font-mono-tabular font-semibold text-[#061128] hover:text-[#1D4ED8] transition-colors"
                      >
                        +92 342 7533805
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('+92 342 7533805', 'phone')}
                    aria-label="Copy phone number"
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#061128] hover:border-slate-300 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedPhone ? (
                      <Check className="w-4 h-4 text-[#1D4ED8]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#061128] text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-medium">{t.emailConcierge}</p>
                      <a
                        href="mailto:letspick01@gmail.com"
                        className="text-base font-medium text-[#061128] hover:text-[#1D4ED8] transition-colors truncate block"
                      >
                        letspick01@gmail.com
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('letspick01@gmail.com', 'email')}
                    aria-label="Copy email address"
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#061128] hover:border-slate-300 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-[#1D4ED8]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Concierge Request
                </label>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Ask about bespoke sizing, corporate gifting, or priority courier..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {contactError && (
                <p className="text-xs font-medium text-rose-700">{contactError}</p>
              )}

              {contactReceiptId && (
                <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-xs text-[#061128] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                  <span>
                    Inquiry <strong className="font-mono-tabular">{contactReceiptId}</strong>{' '}
                    received. Our concierge team will respond via{' '}
                    <strong>letspick01@gmail.com</strong> or <strong>+92 342 7533805</strong>.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={contactSending}
                className="velora-shimmer inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{contactSending ? 'Sending...' : t.sendInquiry}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Clean Editorial Midnight Sapphire Footer */}
      <footer className="bg-[#061128] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="font-display text-2xl font-semibold tracking-wide text-white">
              Velora
            </span>
            <p className="text-xs text-slate-300 mt-1">{t.footerRights}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300">
            <a href="tel:+923427533805" dir="ltr" className="hover:text-white font-mono-tabular">
              +92 342 7533805
            </a>
            <a href="mailto:letspick01@gmail.com" className="hover:text-white">
              letspick01@gmail.com
            </a>
            <a href="#collection" className="hover:text-white">
              {t.navCollection}
            </a>
            <a href="#reviews" className="hover:text-white">
              {t.navReviews}
            </a>
            <a href="#track-order" className="hover:text-white">
              {t.navTrack}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
