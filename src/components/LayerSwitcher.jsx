import { memo } from "react";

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
          <SatelliteIcon className="w-4 h-4" />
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
          <StreetIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Street</span>
        </button>
      </div>
    </div>
  );
});

function SatelliteIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function StreetIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  );
}
