import React from 'react';
import { CATEGORY_COLORS } from '../../utils/constants';

export default function CategoryBadge({ label }) {
  const color = CATEGORY_COLORS[label] || '#64748B';
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
      style={{
        backgroundColor: `${color}14`,
        color,
        borderColor: `${color}30`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
