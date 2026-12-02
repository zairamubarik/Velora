import React from 'react';

export function VaultCardArtwork() {
  return (
    <div className="relative h-full w-full flex items-center justify-center bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#E2E8F0] p-6 select-none overflow-hidden">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 28% 25%, rgba(29, 78, 216, 0.14), transparent 55%)',
        }}
      />
      <svg
        viewBox="0 0 360 225"
        className="relative w-full max-w-[260px] drop-shadow-[0_18px_28px_rgba(6,17,40,0.22)] transition-transform duration-500 group-hover:scale-[1.03]"
        aria-label="Velora Sapphire Collector Metal Card"
      >
        <defs>
          <linearGradient id="veloraCardBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#040B1B" />
            <stop offset="50%" stopColor="#0B1F44" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="veloraSilverStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <rect
          x="6"
          y="6"
          width="348"
          height="213"
          rx="18"
          fill="url(#veloraCardBg)"
          stroke="url(#veloraSilverStroke)"
          strokeWidth="1.5"
        />
        <circle cx="295" cy="45" r="78" fill="#3B82F6" fillOpacity="0.14" />
        <rect
          x="30"
          y="34"
          width="42"
          height="30"
          rx="6"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.2"
          strokeOpacity="0.7"
        />
        <line x1="30" y1="49" x2="72" y2="49" stroke="#CBD5E1" strokeWidth="1" strokeOpacity="0.5" />
        <line x1="51" y1="34" x2="51" y2="64" stroke="#CBD5E1" strokeWidth="1" strokeOpacity="0.5" />
        <text
          x="30"
          y="124"
          fill="#FFFFFF"
          fontSize="30"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="600"
          letterSpacing="3"
        >
          VELORA
        </text>
        <text
          x="30"
          y="148"
          fill="#93C5FD"
          fontSize="10"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="2.4"
        >
          COLLECTOR VAULT PASS
        </text>
        <text
          x="30"
          y="190"
          fill="#E2E8F0"
          fontSize="12"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="1.5"
        >
          CREDIT $500 · PRIORITY ACCESS
        </text>
        <path
          d="M296 164 L312 180 L296 196 L280 180 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.3"
        />
      </svg>
    </div>
  );
}
