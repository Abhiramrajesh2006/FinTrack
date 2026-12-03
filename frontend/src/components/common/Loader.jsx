import React from 'react';

export function Loader({ label = 'Loading financial data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-9 h-9 rounded-full border-[3px] border-[#E5EAF0] border-t-[#16A779] animate-spin" />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="ft-card p-5 animate-pulse">
      <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
      <div className="h-7 w-36 bg-slate-200 dark:bg-slate-700 rounded mt-3" />
      <div className="h-3 w-28 bg-slate-100 dark:bg-slate-800 rounded mt-5" />
    </div>
  );
}
