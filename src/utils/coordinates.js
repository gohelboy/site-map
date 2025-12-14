/**
 * Coordinate conversion utilities
 * Convert between SVG coordinates and geographic coordinates
 */

/**
 * Convert SVG position to lat/lng based on bounds and viewBox
 * @param {Object} svgRect - SVG rectangle {x, y, width, height}
 * @param {string} viewBox - SVG viewBox string "minX minY width height"
 * @param {Object} bounds - Geographic bounds {north, south, east, west}
 * @param {string} position - Where to position: "top-center", "center", "bottom-center"
 * @returns {Object|null} - {lat, lng} or null
 */
export function svgToLatLng(svgRect, viewBox, bounds, position = "top-center") {
  if (!svgRect || !viewBox || !bounds) return null;

  const vbParts = viewBox.split(" ").map(Number);
  const vbWidth = vbParts[2] || 1000;
  const vbHeight = vbParts[3] || 1000;

  const { x, y, width, height } = svgRect;

  let svgX, svgY;
  switch (position) {
    case "center":
      svgX = x + width / 2;
      svgY = y + height / 2;
      break;
    case "bottom-center":
      svgX = x + width / 2;
      svgY = y + height;
      break;
    case "top-center":
    default:
      svgX = x + width / 2;
      svgY = y;
      break;
  }

  const lngRange = bounds.east - bounds.west;
  const latRange = bounds.north - bounds.south;

  return {
    lat: bounds.north - (svgY / vbHeight) * latRange,
    lng: bounds.west + (svgX / vbWidth) * lngRange,
  };
}

/**
 * Create Google Maps LatLngBounds from bounds object
 * @param {Object} bounds - {north, south, east, west}
 * @returns {google.maps.LatLngBounds|null}
 */
export function createLatLngBounds(bounds) {
  if (!window.google?.maps || !bounds) return null;

  return new window.google.maps.LatLngBounds(
    { lat: bounds.south, lng: bounds.west },
    { lat: bounds.north, lng: bounds.east }
  );
}
