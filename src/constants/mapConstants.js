// ===========================================
// Map Configuration
// ===========================================

// Default center (Tower Chok from KML)
export const DEFAULT_CENTER = [70.36553, 20.90935]; // [lng, lat]
export const DEFAULT_ZOOM = 19;

// ===========================================
// Plot Statuses
// ===========================================

export const PLOT_STATUS = {
  AVAILABLE: "AVAILABLE",
  SOLD: "SOLD",
  RESERVED: "RESERVED",
};

// ===========================================
// Plot Status Colors
// ===========================================

export const STATUS_COLORS = {
  [PLOT_STATUS.AVAILABLE]: {
    fill: "rgba(34, 197, 94, 0.3)", // green-500 with opacity
    stroke: "#16a34a", // green-600
    hoverFill: "rgba(34, 197, 94, 0.5)",
  },
  [PLOT_STATUS.SOLD]: {
    fill: "rgba(239, 68, 68, 0.3)", // red-500 with opacity
    stroke: "#dc2626", // red-600
    hoverFill: "rgba(239, 68, 68, 0.5)",
  },
  [PLOT_STATUS.RESERVED]: {
    fill: "rgba(245, 158, 11, 0.3)", // amber-500 with opacity
    stroke: "#d97706", // amber-600
    hoverFill: "rgba(245, 158, 11, 0.5)",
  },
};

// Selected plot style
export const SELECTED_STYLE = {
  strokeWidth: 3,
  fillOpacity: 0.5,
};

// Default plot style
export const DEFAULT_STYLE = {
  strokeWidth: 2,
  fillOpacity: 0.3,
};

// ===========================================
// Default Site Bounds (from KML)
// ===========================================

export const DEFAULT_SITE_BOUNDS = [
  [70.3654315101322, 20.90892367673095],
  [70.36576645322373, 20.90897069011288],
  [70.36565897197954, 20.90978495325561],
  [70.36530441546142, 20.90973256977097],
  [70.3654315101322, 20.90892367673095], // Close the polygon
];
