import React from 'react';

export const MeatzLogo: React.FC<{ className?: string; size?: number; showBackground?: boolean }> = ({
  className = '',
  size = 38,
  showBackground = true,
}) => (
  <div
    className={`inline-flex items-center justify-center shrink-0 font-bold overflow-hidden select-none ${className}`}
    style={{ width: size, height: size }}
  >
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xs">
      {/* Warm Cream Background matching uploaded official logo */}
      {showBackground && (
        <rect width="100" height="100" rx="14" fill="#F0E8DD" />
      )}

      {/* Top Bun (Orange Dome) */}
      <path d="M 8.4 37.6 C 8.4 13.2, 91.6 13.2, 91.6 37.6 Z" fill="#F58C28" />

      {/* MEATZ Wordmark (Collegiate / Athletic Slab Typography) */}
      <text
        x="50"
        y="54.2"
        fontFamily="'Graduate', 'Alfa Slab One', 'Rockwell', 'Courier New', serif"
        fontWeight="900"
        fontSize="21"
        fill="#431920"
        textAnchor="middle"
        dominantBaseline="central"
        letterSpacing="0.6"
      >
        MEATZ
      </text>

      {/* Bottom Bun (Orange Base with rounded bottom) */}
      <path
        d="M 8.4 69.2 L 91.6 69.2 L 91.6 71.6 C 91.6 79.2, 83.2 81, 72 81 L 28 81 C 16.8 81, 8.4 79.2, 8.4 71.6 Z"
        fill="#F58C28"
      />
    </svg>
  </div>
);

export const SaiposLogoBadge: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div
    className="flex items-center justify-center rounded-xl bg-gradient-to-br from-[#2D82FE] to-[#1656C4] text-white shadow-sm font-bold text-xs"
    style={{ width: size, height: size }}
  >
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5h-2v-2h2v2zm0-4h-2V7h2v5.5z" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="white" strokeWidth="2" />
    </svg>
  </div>
);

export const VideoSoftLogoBadge: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div
    className="flex items-center justify-center rounded-xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] border border-[#334155] text-emerald-400 shadow-sm"
    style={{ width: size, height: size }}
  >
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="15" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <circle cx="12" cy="9.5" r="2.5" fill="#34D399" />
    </svg>
  </div>
);

export const DeliveryDiretoLogoBadge: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div
    className="flex items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#E65100] text-white shadow-sm font-black text-[9px] tracking-tight text-center px-0.5 leading-tight"
    style={{ width: size, height: size }}
  >
    <span>DD</span>
  </div>
);

export const IFoodLogoBadge: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div
    className="flex items-center justify-center rounded-xl bg-[#EA1D2C] text-white shadow-sm font-black text-xs italic tracking-tighter"
    style={{ width: size, height: size }}
  >
    <span>iFood</span>
  </div>
);
