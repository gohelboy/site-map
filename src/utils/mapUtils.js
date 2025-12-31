import GeoJSON from "ol/format/GeoJSON";

/**
 * Loads GeoJSON data into an OpenLayers vector source
 * @param {object} source - OpenLayers VectorSource
 * @param {object} geojsonData - GeoJSON FeatureCollection
 */
export function loadGeoJSONToSource(source, geojsonData) {
  if (!source || !geojsonData) return;

  source.clear();
  const features = new GeoJSON().readFeatures(geojsonData, {
    featureProjection: "EPSG:3857",
  });
  source.addFeatures(features);
}

/**
 * Centers map view on an extent
 * @param {object} mapInstance - OpenLayers Map instance
 * @param {Array} extent - Extent array [minX, minY, maxX, maxY]
 * @param {object} options - Fit options
 */
export function fitMapToExtent(mapInstance, extent, options = {}) {
  if (!mapInstance || !extent) return;

  const defaultOptions = {
    padding: [50, 50, 50, 50],
    duration: 500,
    maxZoom: 22,
  };

  const view = mapInstance.getView();
  view.fit(extent, { ...defaultOptions, ...options });
}

/**
 * Centers map on vector source extent
 * @param {object} mapInstance - OpenLayers Map instance
 * @param {object} vectorSource - OpenLayers VectorSource
 * @param {object} imageLayerRef - Reference to image layer (optional)
 */
export function centerMapOnSource(
  mapInstance,
  vectorSource,
  imageLayerRef = null
) {
  if (!mapInstance) return;

  // If image is loaded, fit to image extent
  if (imageLayerRef?.current) {
    const source = imageLayerRef.current.getSource();
    if (source) {
      const extent = source.getImageExtent();
      if (extent) {
        fitMapToExtent(mapInstance, extent);
        return;
      }
    }
  }

  // Otherwise, fit to vector source extent
  if (vectorSource) {
    const extent = vectorSource.getExtent();
    if (extent && extent[0] !== Infinity) {
      fitMapToExtent(mapInstance, extent);
    }
  }
}
