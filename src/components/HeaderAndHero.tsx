import React, {useState} from 'react';
import {motion} from 'motion/react';
import {ArrowRight, ShoppingBag, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export function HeaderAndHero() {
  const {t, cartCount, setBagOpen, applyPromoCode} = useStore();
  const [bannerVisible, setBannerVisible] = useState(true);

  const handleApplyRibbonPromo = () => {
    applyPromoCode('VELORA15');
    setBagOpen(true);
  };

  return (
    <>
      {/* Slim non-sticky promotional announcement strip (<= 36px) */}
      {bannerVisible && (
        <div className="bg-[#0B1F44] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <span className="truncate text-slate-200">{t.promoRibbon}</span>
              <button
                type="button"
                onClick={handleApplyRibbonPromo}
                className="font-semibold text-[#93C5FD] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {t.applyCode}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss promotional announcement"
              className="text-slate-300 hover:text-white p-1 shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#061128]/95 backdrop-blur-md text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-2xl sm:text-[28px] font-semibold tracking-wide text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
          >
            Velora
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
          >
            <a
              href="#collection"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              {t.navCollection}
            </a>
            <a
              href="#reviews"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              {t.navReviews}
            </a>
            <a
              href="#track-order"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              {t.navTrack}
            </a>
            <a
              href="#contact"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              {t.navContact}
            </a>
          </nav>

          {/* Zone 3: Single primary action button */}
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="velora-shimmer inline-flex items-center gap-2 bg-white text-[#061128] hover:bg-[#EFF6FF] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t.bagButton}</span>
            <span className="font-mono-tabular text-xs font-bold bg-[#061128] text-white px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* Radiant Midnight Sapphire & Alabaster Hero */}
      <section id="top" className="velora-navy-prism text-white relative overflow-hidden">
        {/* Ambient sapphire prism gleam orb (compositor-only animation) */}
        <div
          aria-hidden="true"
          className="velora-gleam-orb pointer-events-none absolute -top-24 right-1/4 w-[420px] h-[420px] rounded-full bg-[#3B82F6]/20 blur-[90px]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <motion.div
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#93C5FD] mb-4">
                {t.heroEyebrow}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance] mb-5">
                {t.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-8">
                {t.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#collection"
                  className="velora-shimmer inline-flex items-center gap-2.5 bg-white text-[#061128] hover:bg-[#EFF6FF] px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-transform active:scale-[0.98] shadow-[0_12px_30px_rgba(29,78,216,0.35)]"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </a>
                <a
                  href="#track-order"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white border border-white/25 hover:border-white/50 hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.heroSecondaryCta}
                </a>
              </div>
            </motion.div>

            {/* Right Campaign Visual Column */}
            <motion.div
              initial={{opacity: 0, scale: 0.97}}
              animate={{opacity: 1, scale: 1}}
              transition={{duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 flex"
            >
              <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 bg-[#040B1B] shadow-[0_24px_60px_rgba(0,0,0,0.45)] min-h-[280px] lg:min-h-[380px]">
                <img
                  src="/src/assets/images/hero_velora_atelier_1796237236854.jpg"
                  alt="Velora Midnight Sapphire Chronograph and Faceted Cobalt Perfume Flacon on Carrara Marble"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover lg:h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#040B1B]/65 via-transparent to-transparent pointer-events-none"
                />
                <div className="absolute bottom-4 inset-x-5 flex items-center justify-between gap-4 text-xs text-slate-200">
                  <span>Sapphire Nocturne · Cobalt Aeterna</span>
                  <span className="font-mono-tabular text-white font-medium">Edition 2026</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-width 4-Column Storefront Guarantee Strip below the hero split */}
          <div className="mt-10 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#93C5FD] mb-1">{t.kpiDispatchLabel}</p>
              <p className="text-base sm:text-lg font-semibold text-white font-mono-tabular">
                {t.kpiDispatchValue}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#93C5FD] mb-1">{t.kpiPaymentLabel}</p>
              <p className="text-base sm:text-lg font-semibold text-white font-mono-tabular">
                {t.kpiPaymentValue}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#93C5FD] mb-1">{t.kpiStockLabel}</p>
              <p className="text-base sm:text-lg font-semibold text-white font-mono-tabular">
                {t.kpiStockValue}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#93C5FD] mb-1">{t.kpiRatingLabel}</p>
              <p className="text-base sm:text-lg font-semibold text-white font-mono-tabular">
                {t.kpiRatingValue}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
