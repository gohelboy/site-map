import { Fill, Stroke, Style } from "ol/style";
import { PLOT_STATUS, STATUS_COLORS } from "../constants/mapConstants";

/**
 * Creates a style for a plot feature
 * @param {object} feature - OpenLayers feature
 * @param {boolean} selected - Whether the feature is selected
 * @returns {Style} OpenLayers style
 */
export function createPlotStyle(feature, selected = false) {
  const status = feature.get("status") || PLOT_STATUS.AVAILABLE;
  const colors = STATUS_COLORS[status] || STATUS_COLORS[PLOT_STATUS.AVAILABLE];

  return new Style({
    fill: new Fill({
      color: selected ? colors.hoverFill : colors.fill,
    }),
    stroke: new Stroke({
      color: colors.stroke,
      width: selected ? 3 : 2,
    }),
  });
}

/**
 * Creates a highlighted style for border layer
 * @returns {Style} OpenLayers style for border
 */
export function createBorderStyle() {
  return new Style({
    stroke: new Stroke({
      color: "#FFD700", // Gold color for highlight
      width: 4, // Thick border
      lineDash: [10, 5], // Dashed line for visibility
    }),
    fill: new Fill({
      color: "rgba(255, 215, 0, 0.1)", // Light gold fill with transparency
    }),
  });
}
