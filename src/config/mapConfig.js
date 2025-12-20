/**
 * Map layer configuration
 */
export const MAP_LAYERS = {
  SATELLITE: {
    name: "satellite",
    url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
    maxZoom: 22,
  },
  STREET: {
    name: "street",
    url: "https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    maxZoom: 19,
  },
};

/**
 * Map view configuration
 */
export const MAP_VIEW = {
  maxZoom: 22,
  minZoom: 5,
  defaultDuration: 500,
  defaultPadding: [50, 50, 50, 50],
};

/**
 * Map controls configuration
 */
export const MAP_CONTROLS = {
  zoom: true,
  rotate: false,
  attribution: false,
};
