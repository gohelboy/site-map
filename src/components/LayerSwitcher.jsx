import { memo } from "react";
import { Satellite, Map as MapIcon } from "lucide-react";

/**
 * Map type switcher (Satellite / Street)
 */
export const LayerSwitcher = memo(function LayerSwitcher({
  mapType,
  onMapTypeChange,
}) {
  return (
    <div className="absolute bottom-4 left-4 z-40">
      <div className="bg-white rounded-xl shadow-lg p-1.5 flex gap-1">
        <button
          onClick={() => onMapTypeChange("satellite")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            mapType === "satellite"
              ? "bg-emerald-500 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Satellite className="w-4 h-4" />
          <span className="hidden sm:inline">Satellite</span>
        </button>
        <button
          onClick={() => onMapTypeChange("street")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            mapType === "street"
              ? "bg-emerald-500 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Street</span>
        </button>
      </div>
    </div>
  );
});
