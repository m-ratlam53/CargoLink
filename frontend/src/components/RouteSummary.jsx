import React from 'react';

/** Pickup and drop-off addresses joined by a line. */
const RouteSummary = ({ pickup, drop, clamp = false }) => {
  const text = `text-sm text-navy [overflow-wrap:anywhere] dark:text-stone-200 ${clamp ? 'line-clamp-2' : ''}`;
  return (
    <div className="relative space-y-3">
      <span className="absolute bottom-6 left-[5px] top-3 w-px bg-stone-300 dark:bg-stone-700" aria-hidden />
      <div className="relative pl-6">
        <span className="absolute left-0 top-1 h-[11px] w-[11px] rounded-full border-2 border-brand bg-white dark:border-brand-muted dark:bg-stone-900" aria-hidden />
        <p className="eyebrow">Pickup</p>
        <p className={text}>{pickup}</p>
      </div>
      <div className="relative pl-6">
        <span className="absolute left-0 top-1 h-[11px] w-[11px] rounded-full bg-accent-teal" aria-hidden />
        <p className="eyebrow">Drop-off</p>
        <p className={text}>{drop}</p>
      </div>
    </div>
  );
};

export default RouteSummary;
