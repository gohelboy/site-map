import { svgToLatLng } from "../utils/coordinates";
import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * Plot information card shown in InfoWindow
 */
export function PlotInfoCard({ plot, bounds, viewBox }) {
  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;
  const coords = svgToLatLng(plot.svgRect, viewBox, bounds, "center");

  return (
    <div className="font-sans overflow-hidden rounded-xl bg-white">
      {/* Header */}
      <div
        className={`px-4 pt-4 pb-3 ${
          isAvailable
            ? "bg-linear-to-r from-emerald-600 to-green-500"
            : "bg-linear-to-r from-red-600 to-rose-500"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-white/80 text-xs font-medium">Plot</p>
            <h3 className="text-white font-bold text-lg">{plot.title}</h3>
          </div>
          <StatusBadge status={plot.status} />
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <div>
            <div className="text-[11px] font-semibold text-gray-500 uppercase">
              Price
            </div>
            <div className="text-2xl font-extrabold text-gray-900">
              {plot.price}
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-right">
            <div className="text-[10px] font-semibold text-gray-500 uppercase">
              Size
            </div>
            <div className="text-sm font-bold text-gray-800">{plot.size}</div>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">{plot.description}</p>

        {coords && (
          <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 mb-4">
            <div className="text-[10px] font-semibold text-gray-500 uppercase mb-1">
              Coordinates
            </div>
            <div className="text-xs font-mono text-gray-800">
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {isAvailable ? (
            <button
              className="flex-1 rounded-lg bg-gray-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-black transition-colors"
              onClick={() => alert(`Inquire about ${plot.title}`)}
            >
              Contact Agent
            </button>
          ) : (
            <button
              disabled
              className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-400 cursor-not-allowed"
            >
              Sold Out
            </button>
          )}

          {coords && (
            <button
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
              onClick={() =>
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`,
                  "_blank"
                )
              }
              title="Navigate"
            >
              <LocationIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const isAvailable = status === PLOT_STATUS.AVAILABLE;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? "bg-emerald-200" : "bg-rose-200"
        }`}
      />
      {status}
    </span>
  );
}

function LocationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-5 h-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
}
