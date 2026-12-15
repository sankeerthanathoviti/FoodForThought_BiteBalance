import React from 'react';
import { UtensilsCrossed } from 'lucide-react';

const THEME_VISUALS = {
  'south-indian': {
    bg: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)',
    accent: '#EA580C',
    emoji: '🥘',
    motif: 'Idli · Dosa · Filter Coffee',
  },
  'north-indian': {
    bg: 'linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%)',
    accent: '#C2410C',
    emoji: '🍛',
    motif: 'Rajma · Dal Tadka · Roti',
  },
  tiffin: {
    bg: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
    accent: '#B45309',
    emoji: '🍱',
    motif: 'Homestyle Thali · Khichdi',
  },
  snacks: {
    bg: 'linear-gradient(135deg, #FFE4CC 0%, #FFCC99 100%)',
    accent: '#C2410C',
    emoji: '☕',
    motif: 'Samosa · Kathi Roll · Chai',
  },
  asian: {
    bg: 'linear-gradient(135deg, #FFF1E6 0%, #FFD6BA 100%)',
    accent: '#EA580C',
    emoji: '🍜',
    motif: 'Momos · Hakka Noodles',
  },
  breakfast: {
    bg: 'linear-gradient(135deg, #FEF9C3 0%, #FED7AA 100%)',
    accent: '#D97706',
    emoji: '🥞',
    motif: 'Poha · Paratha · Omelette',
  },
  biryani: {
    bg: 'linear-gradient(135deg, #FFEDD5 0%, #FDBA74 100%)',
    accent: '#9A3412',
    emoji: '🍲',
    motif: 'Mini Dum Biryani · Raita',
  },
  healthy: {
    bg: 'linear-gradient(135deg, #ECFDF5 0%, #FFEAD5 100%)',
    accent: '#C2410C',
    emoji: '🥗',
    motif: 'Protein Bowls · Oats · Chaat',
  },
};

export function BrandLogo({ size = 40, iconSize = 20 }) {
  return (
    <div
      className="brand-mark"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)',
        color: '#FFFFFF',
        boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
      }}
    >
      <UtensilsCrossed size={iconSize} strokeWidth={2.2} />
    </div>
  );
}

export function FoodBanner({
  theme = 'north-indian',
  topLeftBadge = null,
  topRightBadge = null,
  height = 132,
}) {
  const vis = THEME_VISUALS[theme] || THEME_VISUALS['north-indian'];

  return (
    <div
      className="food-visual-banner"
      style={{
        height,
        background: vis.bg,
      }}
    >
      {/* Subtle decorative geometric food circles */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 320 132"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, opacity: 0.35 }}
        aria-hidden="true"
      >
        <circle cx="270" cy="28" r="46" fill="#FFFFFF" />
        <circle cx="48" cy="112" r="38" fill="#FFFFFF" />
        <circle cx="165" cy="66" r="54" fill="#FFFFFF" fillOpacity="0.45" />
      </svg>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          textAlign: 'center',
          padding: '0 14px',
        }}
      >
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 16,
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            boxShadow: '0 6px 16px rgba(194, 65, 12, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
          }}
        >
          <span role="img" aria-hidden="true">
            {vis.emoji}
          </span>
        </div>
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            color: vis.accent,
            letterSpacing: '0.02em',
          }}
        >
          {vis.motif}
        </span>
      </div>

      {topLeftBadge && <div className="food-visual-badge-tl">{topLeftBadge}</div>}
      {topRightBadge && <div className="food-visual-badge-tr">{topRightBadge}</div>}
    </div>
  );
}
