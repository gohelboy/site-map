/**
 * Google Maps Configuration
 * Central configuration for map settings and defaults
 */

export const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

export const MAP_OPTIONS = {
  disableDefaultUI: true,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  mapTypeId: "satellite",
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    },
  ],
};

export const DEFAULT_ZOOM = 19;
export const FIT_BOUNDS_PADDING = 50;

/**
 * Default site configuration
 * Used when no site is loaded
 */
export const DEFAULT_SITE_CONFIG = {
  name: "New Site",
  svgUrl: "",
  viewBox: "0 0 1000 1000",
  center: { lat: 20.90935, lng: 70.36553 },
  bounds: {
    north: 20.90978,
    south: 20.90892,
    east: 70.36577,
    west: 70.3653,
  },
};

/**
 * Plot status options
 */
export const PLOT_STATUS = {
  AVAILABLE: "AVAILABLE",
  SOLD: "SOLD",
  RESERVED: "RESERVED",
};

/**
 * Status colors for plots
 */
export const STATUS_COLORS = {
  AVAILABLE: {
    stroke: "#22c55e",
    fill: "rgba(34,197,94,0.25)",
    fillTransparent: "transparent",
  },
  SOLD: {
    stroke: "#ef4444",
    fill: "rgba(239,68,68,0.25)",
    fillTransparent: "transparent",
  },
  RESERVED: {
    stroke: "#f59e0b",
    fill: "rgba(245,158,11,0.25)",
    fillTransparent: "transparent",
  },
};
