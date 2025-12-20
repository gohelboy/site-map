import { memo } from "react";
import { X, MapPin, Phone, Map as MapIcon } from "lucide-react";
import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * Plot information popup - CSS positioned, simpler and more reliable
 */
export const PlotPopup = memo(function PlotPopup({ plot, position, onClose }) {
  if (!plot || !position) return null;

  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;
  const isSold = plot.status === PLOT_STATUS.SOLD;

  const statusColors = {
    [PLOT_STATUS.AVAILABLE]: {
      gradient: "from-emerald-500 to-green-600",
    },
    [PLOT_STATUS.SOLD]: {
      gradient: "from-red-500 to-red-600",
    },
    [PLOT_STATUS.RESERVED]: {
      gradient: "from-amber-500 to-orange-600",
    },
  };

  const colors =
    statusColors[plot.status] || statusColors[PLOT_STATUS.AVAILABLE];

  return (
    <div
      className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-fade-in"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden w-80 border border-gray-100">
        {/* Header */}
        <div className={`bg-linear-to-r ${colors.gradient} px-4 py-3 relative`}>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg
              className="w-full h-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <pattern
                id="popup-grid"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="white"
                  strokeWidth="0.5"
                />
              </pattern>
              <rect width="100" height="100" fill="url(#popup-grid)" />
            </svg>
          </div>

          <div className="relative flex items-start justify-between pr-8">
            <div>
              <p className="text-white/80 text-xs font-medium">Plot</p>
              <h3 className="text-white font-bold text-lg leading-tight">
                {plot.title}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase bg-white/20 text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
              {plot.status}
            </span>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          <div className="flex gap-4 mb-3">
            <div className="flex-1">
              <div className="text-[10px] font-semibold text-gray-500 uppercase">
                Price
              </div>
              <div className="text-lg font-bold text-gray-900">
                {plot.price}
              </div>
            </div>
            <div className="w-px bg-gray-200" />
            <div className="flex-1">
              <div className="text-[10px] font-semibold text-gray-500 uppercase">
                Size
              </div>
              <div className="text-lg font-bold text-gray-900">{plot.size}</div>
            </div>
          </div>

          {plot.description && (
            <p className="text-sm text-gray-600 mb-3 border-l-2 border-gray-200 pl-3">
              {plot.description}
            </p>
          )}

          {/* Coordinates */}
          {position && (
            <div className="rounded-lg bg-gray-50 px-3 py-2 mb-3 border border-gray-100">
              <div className="text-[10px] font-semibold text-gray-500 uppercase mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                Coordinates
              </div>
              <div className="text-xs font-mono text-gray-800">
                {position[1].toFixed(6)}, {position[0].toFixed(6)}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            {isAvailable ? (
              <button
                className="flex-1 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition-colors btn-press flex items-center justify-center gap-1"
                onClick={() => alert(`Inquire about ${plot.title}`)}
              >
                <Phone className="w-4 h-4" />
                Contact Agent
              </button>
            ) : (
              <button
                disabled
                className="flex-1 rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-semibold text-gray-400 border border-gray-200 cursor-not-allowed flex items-center justify-center gap-1"
              >
                <X className="w-4 h-4" />
                {isSold ? "Sold Out" : "Reserved"}
              </button>
            )}

            {position && (
              <button
                className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors shadow-sm btn-press flex items-center justify-center"
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${position[1]},${position[0]}`,
                    "_blank"
                  )
                }
                title="Get Directions"
              >
                <MapIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 -z-10" onClick={onClose} />
    </div>
  );
});
