import React from 'react';

export default function Logo({ light = false, size = 'md' }) {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes[size]} rounded-xl bg-[#142B45] flex items-center justify-center shadow-sm border border-white/10`}
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
          <rect x="4" y="17" width="4.5" height="10" rx="1.5" fill="#94A3B8" />
          <rect x="11.5" y="12" width="4.5" height="15" rx="1.5" fill="#16A779" />
          <rect x="19" y="7" width="4.5" height="20" rx="1.5" fill="#FFFFFF" />
          <path
            d="M5 13L13 8L20 10.5L27 5"
            stroke="#16A779"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="5" r="2" fill="#16A779" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSizes[size]} font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-[#142B45] dark:text-white'
          }`}
        >
          Fin<span className="text-[#16A779]">Track</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-widest uppercase ${
            light ? 'text-slate-300' : 'text-slate-400'
          }`}
        >
          Personal Finance
        </span>
      </div>
    </div>
  );
}
