import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
  variant?: 'default' | 'white';
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  variant = 'default',
}) => {
  const sizeMap = {
    sm: { box: 'w-7 h-7', icon: 16, text: 'text-sm', badge: 'text-[9px] px-1.5 py-0.5' },
    md: { box: 'w-9 h-9', icon: 20, text: 'text-base', badge: 'text-[10px] px-2 py-0.5' },
    lg: { box: 'w-12 h-12', icon: 26, text: 'text-xl', badge: 'text-xs px-2.5 py-0.5' },
  };

  const current = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric Vector Logo Mark */}
      <div
        className={`${current.box} rounded-2xl bg-slate-900 flex items-center justify-center shrink-0 shadow-xs relative overflow-hidden group transition-transform duration-300 hover:scale-105`}
      >
        {/* Subtle ambient gradient glow inside box */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/30 via-transparent to-emerald-400/20 pointer-events-none" />

        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1.5 transition-transform duration-300 group-hover:rotate-6"
        >
          <defs>
            <linearGradient id="logoGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="0.5" stopColor="#6366f1" />
              <stop offset="1" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="sparkGrad" x1="16" y1="8" x2="24" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>

          {/* Interlocking modern loop / chat support curve */}
          <path
            d="M8 12C8 9.79086 9.79086 8 12 8H20C22.2091 8 24 9.79086 24 12V18C24 20.2091 22.2091 22 20 22H15L10 25.5V22C8.89543 22 8 21.1046 8 20V12Z"
            stroke="url(#logoGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Center intelligence nexus dot / spark */}
          <circle cx="16" cy="15" r="2.5" fill="url(#sparkGrad)" />

          {/* Precision accent pulse */}
          <path
            d="M16 11V12.5M16 17.5V19M12 15H13.5M18.5 15H20"
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex items-center gap-1.5">
          <span
            className={`font-black tracking-tight ${
              variant === 'white' ? 'text-white' : 'text-slate-900'
            } ${current.text}`}
          >
            Support<span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Desk</span>
          </span>
          <span
            className={`rounded-full font-bold uppercase tracking-wider ${current.badge} ${
              variant === 'white'
                ? 'bg-white/10 text-white/90 border border-white/20'
                : 'bg-slate-100 text-slate-600 border border-slate-200/80'
            }`}
          >
            AI
          </span>
        </div>
      )}
    </div>
  );
};
