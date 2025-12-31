import { memo } from "react";
import { Satellite, Map as MapIcon } from "lucide-react";

/**
 * Premium Map Type Switcher
 */
export const LayerSwitcher = memo(function LayerSwitcher({
  mapType,
  onMapTypeChange,
}) {
  return (
    <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 z-40">
      <div className="bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-xl p-1.5 sm:p-2 flex gap-1.5 sm:gap-2 border border-gray-100/50">
        <button
          onClick={() => onMapTypeChange("satellite")}
          className={`flex items-center gap-1.5 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all relative group touch-manipulation ${
            mapType === "satellite"
              ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-lg shadow-emerald-500/30"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Satellite className="w-4 h-4" />
          <span className="hidden sm:inline">Satellite</span>
          {mapType === "satellite" && (
            <div className="absolute inset-0 rounded-lg sm:rounded-xl bg-white/20 animate-pulse" />
          )}
        </button>
        <button
          onClick={() => onMapTypeChange("street")}
          className={`flex items-center gap-1.5 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all relative group touch-manipulation ${
            mapType === "street"
              ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-lg shadow-emerald-500/30"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Street</span>
          {mapType === "street" && (
            <div className="absolute inset-0 rounded-lg sm:rounded-xl bg-white/20 animate-pulse" />
          )}
        </button>
      </div>
    </div>
  );
});
