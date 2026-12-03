import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your filters or add a new entry to get started.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-[#D7E0EA] dark:border-slate-700 bg-slate-50/50 dark:bg-[#0F1C2E]/40">
      <div className="w-12 h-12 rounded-2xl bg-[#EEF3F8] dark:bg-slate-800 text-[#142B45] dark:text-slate-200 flex items-center justify-center mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-[#142B45] dark:text-white">{title}</h4>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="ft-btn-emerald mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
