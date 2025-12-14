import { memo } from "react";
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Contact Agent
              </button>
            ) : (
              <button
                disabled
                className="flex-1 rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-semibold text-gray-400 border border-gray-200 cursor-not-allowed flex items-center justify-center gap-1"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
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
