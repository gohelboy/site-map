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
