import React from 'react';
import { formatDateTime } from '../utils/cargoDisplay';

const steps = [
  { key: 'BOOKED', label: 'Booked' },
  { key: 'MATCHED', label: 'Load matching', sharedOnly: true },
  { key: 'DRIVER_ASSIGNED', label: 'Driver assigned' },
  { key: 'IN_TRANSIT', label: 'In transit' },
  { key: 'DELIVERED', label: 'Delivered' }
];

const StatusTimeline = ({ status, shared, createdAt, updatedAt }) => {
  const visible = steps.filter((s) => shared || !s.sharedOnly);
  const currentIndex = Math.max(0, visible.findIndex((s) => s.key === status));
  const finished = status === 'DELIVERED';

  return (
    <ol className="card flex flex-col gap-0 p-5 sm:flex-row sm:p-6">
      {visible.map((step, idx) => {
        const done = idx < currentIndex || finished;
        const current = idx === currentIndex && !finished;
        const time = idx === 0 ? createdAt : idx === currentIndex ? updatedAt : null;
        return (
          <li
            key={step.key}
            aria-current={idx === currentIndex ? 'step' : undefined}
            className="relative flex flex-1 gap-3 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-0 sm:pb-0"
          >
            {idx < visible.length - 1 && (
              <span
                className={`absolute left-[15px] top-8 h-full w-0.5 sm:left-1/2 sm:top-[15px] sm:h-0.5 sm:w-full ${
                  idx < currentIndex ? 'bg-brand' : 'bg-stone-200 dark:bg-stone-700'
                }`}
                aria-hidden
              />
            )}
            <span
              className={`relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                done
                  ? 'border-brand bg-brand text-white'
                  : current
                    ? 'border-brand bg-white text-brand ring-4 ring-brand/20 dark:bg-stone-900 dark:text-brand-muted'
                    : 'border-stone-300 bg-white text-stone-400 dark:border-stone-700 dark:bg-stone-900'
              }`}
            >
              {done ? '✓' : idx + 1}
            </span>
            <div className="pt-1 sm:pt-2 sm:text-center">
              <p className={`text-sm font-medium ${done || current ? 'text-navy dark:text-white' : 'text-stone-400 dark:text-stone-500'}`}>
                {step.label}
              </p>
              {time && <p className="eyebrow">{formatDateTime(time)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default StatusTimeline;
