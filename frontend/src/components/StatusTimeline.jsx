import React from 'react';

const steps = [
  { key: 'BOOKED', label: 'Booked' },
  { key: 'MATCHED', label: 'Matched' },
  { key: 'DRIVER_ASSIGNED', label: 'Driver assigned' },
  { key: 'IN_TRANSIT', label: 'In transit' },
  { key: 'DELIVERED', label: 'Delivered' }
];

const StatusTimeline = ({ status, createdAt }) => {
  const currentIndex = steps.findIndex((s) => s.key === status);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;

  const fmt = (d) => {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return '—';
    }
  };

  return (
    <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 to-white px-4 py-6 md:px-8">
      <div className="relative flex min-w-0 items-start justify-between gap-0 overflow-x-auto pb-2">
        {steps.map((step, idx) => {
          const done = idx < safeIndex;
          const current = idx === safeIndex;

          return (
            <div key={step.key} className="relative flex min-w-[72px] flex-1 flex-col items-center">
              {idx < steps.length - 1 && (
                <div
                  className={`absolute left-[50%] top-4 z-0 h-0.5 w-full ${idx < safeIndex ? 'bg-brand' : 'bg-stone-200'}`}
                  aria-hidden
                />
              )}
              <div
                className={`relative z-[1] flex h-8 w-8 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                  done
                    ? 'border-brand bg-brand text-white'
                    : current
                    ? 'border-accent-orange bg-accent-orange text-white'
                    : 'border-stone-200 bg-white text-stone-300'
                }`}
              >
                {done ? '✓' : idx + 1}
              </div>
              <p className={`mt-2 max-w-[100px] text-center text-[10px] font-semibold uppercase leading-tight ${done || current ? 'text-navy' : 'text-stone-400'}`}>
                {step.label}
              </p>
              <p className="mt-1 text-center text-[10px] text-stone-500">
                {idx === 0 && fmt(createdAt)}
                {idx > 0 && done && '✓'}
                {current && idx > 0 && 'Now'}
                {!done && !current && idx === steps.length - 1 && 'Est.'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
