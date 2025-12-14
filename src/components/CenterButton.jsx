import { memo } from "react";

/**
 * Floating button to center map on site
 */
export const CenterButton = memo(function CenterButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-4 right-4 z-40 p-3 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 btn-press group"
      title="Center on site"
      aria-label="Center map on site"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5 text-gray-700 group-hover:text-emerald-600 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"
        />
      </svg>
    </button>
  );
});
