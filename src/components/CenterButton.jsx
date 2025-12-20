import { memo } from "react";
import { Home } from "lucide-react";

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
      <Home className="w-5 h-5 text-gray-700 group-hover:text-emerald-600 transition-colors" />
    </button>
  );
});
