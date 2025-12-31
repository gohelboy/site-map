import { memo } from "react";
import { Home } from "lucide-react";

/**
 * Premium Floating Center Button
 */
export const CenterButton = memo(function CenterButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 p-3 sm:p-4 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-110 active:scale-95 btn-press group border border-gray-100/50 touch-manipulation"
      title="Center on site"
      aria-label="Center map on site"
    >
      <div className="relative">
        <Home className="w-5 h-5 text-gray-700 group-hover:text-emerald-600 transition-colors" />
        <div className="absolute inset-0 bg-emerald-500/10 rounded-full scale-0 group-hover:scale-150 transition-transform duration-300" />
      </div>
    </button>
  );
});
