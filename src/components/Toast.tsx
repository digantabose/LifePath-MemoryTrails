import React from 'react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[120] max-w-[92vw]"
    >
      <div className="flex items-center gap-2.5 bg-[#161a32]/95 text-white px-4 py-2.5 rounded-full shadow-2xl border border-white/10 backdrop-blur-md">
        <span className="material-symbols-outlined text-[18px] text-[#fea52a]">check_circle</span>
        <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 text-white/70 hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>
    </div>
  );
};
