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
      className="fixed top-16 right-3 left-3 sm:top-5 sm:right-5 sm:left-auto z-40 animate-scale-in w-auto sm:w-88 max-w-sm"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white/98 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden border border-gray-100/50 max-h-[calc(100vh-5rem)] sm:max-h-[80vh] overflow-y-auto">
        {/* Premium Header */}
        <div
          className={`bg-gradient-to-r ${colors.gradient} px-4 sm:px-6 py-3 sm:py-4 relative overflow-hidden`}
        >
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

          <div className="relative flex items-start justify-between pr-8 sm:pr-10">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-white/80 text-[10px] sm:text-xs font-medium">
                Plot
              </p>
              <h3 className="text-white font-bold text-base sm:text-lg leading-tight truncate">
                {plot.title}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase bg-white/20 text-white shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
              <span className="hidden xs:inline">{plot.status}</span>
              <span className="xs:hidden">{plot.status.substring(0, 1)}</span>
            </span>
          </div>

          {/* Premium Close button */}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-xl hover:bg-white/20 transition-all hover:scale-110 active:scale-95 group touch-manipulation"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-white group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Premium Body */}
        <div className="p-4 sm:p-6 bg-gradient-to-b from-white to-gray-50/30 overflow-y-auto">
          <div className="flex gap-3 sm:gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <div className="text-[9px] sm:text-[10px] font-semibold text-gray-500 uppercase">
                Price
              </div>
              <div className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {plot.price}
              </div>
            </div>
            <div className="w-px bg-gray-200 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[9px] sm:text-[10px] font-semibold text-gray-500 uppercase">
                Size
              </div>
              <div className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {plot.size}
              </div>
            </div>
          </div>

          {plot.description && (
            <p className="text-xs sm:text-sm text-gray-600 mb-3 border-l-2 border-gray-200 pl-2 sm:pl-3 line-clamp-2">
              {plot.description}
            </p>
          )}

          {/* Coordinates */}
          {position && (
            <div className="rounded-lg bg-gray-50 px-2 sm:px-3 py-1.5 sm:py-2 mb-3 border border-gray-100">
              <div className="text-[9px] sm:text-[10px] font-semibold text-gray-500 uppercase mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                Coordinates
              </div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-800 break-all">
                {position[1].toFixed(6)}, {position[0].toFixed(6)}
              </div>
            </div>
          )}

          {/* Premium Action Buttons */}
          <div className="flex gap-2 sm:gap-3">
            {isAvailable ? (
              <button
                className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-700 hover:to-green-700 hover:shadow-xl hover:shadow-emerald-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] btn-press flex items-center justify-center gap-1.5 sm:gap-2 group touch-manipulation"
                onClick={() => alert(`Inquire about ${plot.title}`)}
              >
                <Phone className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="hidden xs:inline">Contact Agent</span>
                <span className="xs:hidden">Contact</span>
              </button>
            ) : (
              <button
                disabled
                className="flex-1 rounded-xl bg-gray-100 px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-gray-400 border border-gray-200 cursor-not-allowed flex items-center justify-center gap-1.5 sm:gap-2"
              >
                <X className="w-4 h-4" />
                <span className="hidden xs:inline">
                  {isSold ? "Sold Out" : "Reserved"}
                </span>
                <span className="xs:hidden">
                  {isSold ? "Sold" : "Reserved"}
                </span>
              </button>
            )}

            {position && (
              <button
                className="rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md btn-press flex items-center justify-center group touch-manipulation shrink-0"
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${position[1]},${position[0]}`,
                    "_blank"
                  )
                }
                title="Get Directions"
              >
                <MapIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
