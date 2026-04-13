import React from 'react';

/** Dismissible inline notice for header/toolbar feedback. */
const FlashBar = ({ message, onDismiss }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-4 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950"
    >
      <span>{message}</span>
      <button type="button" className="shrink-0 font-semibold text-brand hover:underline" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
};

export default FlashBar;
