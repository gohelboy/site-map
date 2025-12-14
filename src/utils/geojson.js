import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * Creates a GeoJSON Feature for a plot
 * @param {string} id - Unique plot ID
 * @param {Array} coordinates - Polygon coordinates
 * @param {object} properties - Plot properties
 * @returns {object} GeoJSON Feature
 */
export function createPlotFeature(id, coordinates, properties = {}) {
  return {
    type: "Feature",
    id,
    geometry: {
      type: "Polygon",
      coordinates,
    },
    properties: {
      id,
      title: properties.title || `Plot ${id}`,
      status: properties.status || PLOT_STATUS.AVAILABLE,
      price: properties.price || "Contact for price",
      size: properties.size || "N/A",
      description: properties.description || "",
      ...properties,
    },
  };
}

/**
 * Creates a GeoJSON FeatureCollection from an array of features
 * @param {Array} features - Array of GeoJSON features
 * @returns {object} GeoJSON FeatureCollection
 */
export function createFeatureCollection(features) {
  return {
    type: "FeatureCollection",
    features,
  };
}

/**
 * Merges plot properties with GeoJSON features
 * @param {object} geojson - GeoJSON FeatureCollection
 * @param {object} plotOverrides - Object mapping plot IDs to property overrides
 * @returns {object} Updated GeoJSON
 */
export function mergeGeoJSONWithOverrides(geojson, plotOverrides) {
  if (!geojson || geojson.type !== "FeatureCollection") return geojson;

  return {
    ...geojson,
    features: geojson.features.map((feature) => {
      const overrides = plotOverrides[feature.id] || {};
      return {
        ...feature,
        properties: {
          ...feature.properties,
          ...overrides,
        },
      };
    }),
  };
}
