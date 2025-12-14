import { memo } from "react";

/**
 * Premium floating button to center map on site
 */
export const CenterButton = memo(function CenterButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 glass rounded-2xl shadow-lg p-4 hover:bg-white hover:shadow-xl transition-all hover:scale-105 active:scale-95 group"
      title="Center on Site"
      aria-label="Center map on site"
    >
      <div className="relative">
        <svg
          className="w-6 h-6 text-gray-700 group-hover:text-emerald-600 transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        {/* Pulse animation */}
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full opacity-75 animate-ping" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full" />
      </div>
    </button>
  );
});
