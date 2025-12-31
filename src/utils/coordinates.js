/**
 * Transform GeoJSON coordinates from one bounds to another
 * @param {object} geojson - GeoJSON FeatureCollection
 * @param {object} oldBounds - { sw: {lng, lat}, ne: {lng, lat} }
 * @param {object} newBounds - { sw: {lng, lat}, ne: {lng, lat} }
 * @returns {object} Transformed GeoJSON
 */
export function transformGeoJSON(geojson, oldBounds, newBounds) {
  if (!geojson || !oldBounds || !newBounds) return geojson;

  const oldWidth = oldBounds.ne.lng - oldBounds.sw.lng;
  const oldHeight = oldBounds.ne.lat - oldBounds.sw.lat;
  const newWidth = newBounds.ne.lng - newBounds.sw.lng;
  const newHeight = newBounds.ne.lat - newBounds.sw.lat;

  const scaleX = newWidth / oldWidth;
  const scaleY = newHeight / oldHeight;

  const transformCoord = (coord) => [
    (coord[0] - oldBounds.sw.lng) * scaleX + newBounds.sw.lng,
    (coord[1] - oldBounds.sw.lat) * scaleY + newBounds.sw.lat,
  ];

  const transformedFeatures = geojson.features.map((feature) => {
    if (feature.geometry.type === "Polygon") {
      return {
        ...feature,
        geometry: {
          ...feature.geometry,
          coordinates: feature.geometry.coordinates.map((ring) =>
            ring.map(transformCoord)
          ),
        },
      };
    } else if (feature.geometry.type === "LineString") {
      return {
        ...feature,
        geometry: {
          ...feature.geometry,
          coordinates: feature.geometry.coordinates.map(transformCoord),
        },
      };
    }
    return feature;
  });

  return { ...geojson, features: transformedFeatures };
}
