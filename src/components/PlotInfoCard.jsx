import { memo } from "react";
import { svgToLatLng } from "../utils/coordinates";
import { PLOT_STATUS, STATUS_COLORS } from "../constants/mapConstants";

/**
 * Premium plot information card for InfoWindow
 */
export const PlotInfoCard = memo(function PlotInfoCard({
  plot,
  bounds,
  viewBox,
}) {
  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;
  const isSold = plot.status === PLOT_STATUS.SOLD;
  const coords = svgToLatLng(plot.svgRect, viewBox, bounds, "center");
  const colors = STATUS_COLORS[plot.status] || STATUS_COLORS.AVAILABLE;

  return (
    <div className="font-sans w-72 overflow-hidden rounded-2xl bg-white shadow-xl">
      {/* Header */}
      <div
        className="relative px-5 pt-5 pb-4"
        style={{
          background: `linear-gradient(135deg, ${
            colors.stroke
          } 0%, ${adjustColor(colors.stroke, -20)} 100%)`,
        }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg
            className="w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <pattern
              id="grid"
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
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-white/70 text-xs font-medium uppercase tracking-wider">
                Plot
              </span>
              <StatusBadge status={plot.status} />
            </div>
            <h3 className="text-white font-bold text-xl">{plot.title}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            {isAvailable ? <CheckIcon /> : isSold ? <XIcon /> : <ClockIcon />}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        {/* Price & Size */}
        <div className="flex items-stretch gap-3 mb-4">
          <div className="flex-1 p-3 bg-gray-50 rounded-xl">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Price
            </div>
            <div className="text-lg font-extrabold text-gray-900">
              {plot.price}
            </div>
          </div>
          <div className="w-px bg-gray-100" />
          <div className="flex-1 p-3 bg-gray-50 rounded-xl">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Size
            </div>
            <div className="text-lg font-extrabold text-gray-900">
              {plot.size}
            </div>
          </div>
        </div>

        {/* Description */}
        {plot.description && (
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            {plot.description}
          </p>
        )}

        {/* Coordinates */}
        {coords && (
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-4">
            <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center">
              <LocationIcon />
            </div>
            <div className="flex-1">
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                Coordinates
              </div>
              <div className="text-xs font-mono text-gray-700">
                {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {isAvailable ? (
            <button
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-black transition-colors btn-press"
              onClick={() => alert(`Inquire about ${plot.title}`)}
            >
              <PhoneIcon />
              Contact Agent
            </button>
          ) : (
            <button
              disabled
              className="flex-1 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-400 cursor-not-allowed"
            >
              {isSold ? "Sold Out" : "Reserved"}
            </button>
          )}

          {coords && (
            <button
              className="rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all btn-press"
              onClick={() =>
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`,
                  "_blank"
                )
              }
              title="Get Directions"
            >
              <NavigationIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

function StatusBadge({ status }) {
  const isAvailable = status === PLOT_STATUS.AVAILABLE;
  const isSold = status === PLOT_STATUS.SOLD;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur px-2 py-0.5 text-[10px] font-bold uppercase text-white">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? "bg-white" : isSold ? "bg-red-200" : "bg-yellow-200"
        }`}
      />
      {status}
    </span>
  );
}

// Icons
function CheckIcon() {
  return (
    <svg
      className="w-6 h-6 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      className="w-6 h-6 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      className="w-6 h-6 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  );
}

function NavigationIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

// Helper to darken/lighten colors
function adjustColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return `#${(
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  )
    .toString(16)
    .slice(1)}`;
}
