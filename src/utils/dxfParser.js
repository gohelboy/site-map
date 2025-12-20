import DxfParser from "dxf-parser";
import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * Parse DXF file content and extract layer information
 * @param {string} dxfContent - Raw DXF file content
 * @returns {object} Parsed DXF data with layers and entities
 */
export function parseDxfFile(dxfContent) {
  const parser = new DxfParser();
  try {
    const dxf = parser.parseSync(dxfContent);
    return dxf;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Failed to parse DXF:", error);
    }
    throw new Error("Invalid DXF file format");
  }
}

/**
 * Get list of layer names from parsed DXF
 * @param {object} dxf - Parsed DXF object
 * @returns {string[]} Array of layer names
 */
export function getDxfLayers(dxf) {
  if (!dxf?.tables?.layer?.layers) return [];
  return Object.keys(dxf.tables.layer.layers);
}

/**
 * Extract closed polylines from a specific layer
 * @param {object} dxf - Parsed DXF object
 * @param {string} layerName - Layer name to extract from (null for all layers)
 * @returns {Array} Array of polyline objects with vertices
 */
export function extractPolylinesFromLayer(dxf, layerName = null) {
  if (!dxf?.entities) return [];

  const polylines = [];

  for (const entity of dxf.entities) {
    // Filter by layer if specified
    if (layerName && entity.layer !== layerName) continue;

    // Handle LWPOLYLINE (lightweight polyline)
    if (entity.type === "LWPOLYLINE" || entity.type === "POLYLINE") {
      const vertices = entity.vertices || [];

      // Check if it's a closed polyline (flag 1 = closed)
      const isClosed = entity.shape || (entity.flags && entity.flags === 1);

      if (vertices.length >= 3) {
        const coords = vertices.map((v) => [v.x, v.y]);

        // Close the polygon if not already closed
        if (isClosed && coords.length > 0) {
          const first = coords[0];
          const last = coords[coords.length - 1];
          if (first[0] !== last[0] || first[1] !== last[1]) {
            coords.push([...first]);
          }
        }

        polylines.push({
          layer: entity.layer,
          vertices: coords,
          closed: isClosed,
          handle: entity.handle,
        });
      }
    }
  }

  return polylines;
}

/**
 * Get bounding box of entities from a specific layer
 * @param {object} dxf - Parsed DXF object
 * @param {string} layerName - Layer name to get bounds from (null for all layers)
 * @returns {object} { minX, maxX, minY, maxY }
 */
export function getDxfBoundsFromLayer(dxf, layerName = null) {
  let minX = Infinity,
    maxX = -Infinity;
  let minY = Infinity,
    maxY = -Infinity;

  if (!dxf?.entities) return null;

  for (const entity of dxf.entities) {
    // Filter by layer if specified
    if (layerName && entity.layer !== layerName) continue;

    if (entity.vertices) {
      for (const v of entity.vertices) {
        minX = Math.min(minX, v.x);
        maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      }
    }
    // Handle LINE entities
    if (entity.type === "LINE") {
      if (entity.start) {
        minX = Math.min(minX, entity.start.x);
        maxX = Math.max(maxX, entity.start.x);
        minY = Math.min(minY, entity.start.y);
        maxY = Math.max(maxY, entity.start.y);
      }
      if (entity.end) {
        minX = Math.min(minX, entity.end.x);
        maxX = Math.max(maxX, entity.end.x);
        minY = Math.min(minY, entity.end.y);
        maxY = Math.max(maxY, entity.end.y);
      }
    }
  }

  if (minX === Infinity) return null;
  return { minX, maxX, minY, maxY };
}

/**
 * Get bounding box of all entities in DXF
 * @param {object} dxf - Parsed DXF object
 * @returns {object} { minX, maxX, minY, maxY }
 */
export function getDxfBounds(dxf) {
  return getDxfBoundsFromLayer(dxf, null);
}

/**
 * Transform DXF coordinates to geo coordinates
 * @param {number} x - DXF X coordinate
 * @param {number} y - DXF Y coordinate
 * @param {object} dxfBounds - { minX, maxX, minY, maxY }
 * @param {object} geoBounds - { sw: {lng, lat}, ne: {lng, lat} }
 * @returns {Array} [lng, lat]
 */
export function dxfToGeoCoord(x, y, dxfBounds, geoBounds) {
  const { minX, maxX, minY, maxY } = dxfBounds;
  const { sw, ne } = geoBounds;

  // Calculate normalized position (0-1) in DXF space
  const normalizedX = (x - minX) / (maxX - minX);
  const normalizedY = (y - minY) / (maxY - minY);

  // Map to geo coordinates
  const lng = sw.lng + normalizedX * (ne.lng - sw.lng);
  const lat = sw.lat + normalizedY * (ne.lat - sw.lat);

  return [lng, lat];
}

/**
 * Convert DXF polylines to GeoJSON FeatureCollection
 * @param {Array} polylines - Array of polyline objects
 * @param {object} dxfBounds - DXF coordinate bounds
 * @param {object} geoBounds - Geo coordinate bounds { sw: {lng, lat}, ne: {lng, lat} }
 * @returns {object} GeoJSON FeatureCollection
 */
export function polylinesToGeoJSON(polylines, dxfBounds, geoBounds) {
  const features = polylines.map((polyline, index) => {
    const geoCoords = polyline.vertices.map((vertex) =>
      dxfToGeoCoord(vertex[0], vertex[1], dxfBounds, geoBounds)
    );

    // Ensure polygon is closed
    if (geoCoords.length > 0) {
      const first = geoCoords[0];
      const last = geoCoords[geoCoords.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) {
        geoCoords.push([...first]);
      }
    }

    return {
      type: "Feature",
      id: index + 1,
      properties: {
        id: index + 1,
        title: `Plot ${index + 1}`,
        status: PLOT_STATUS.AVAILABLE,
        price: "Contact for price",
        size: "N/A",
        description: `Imported from layer: ${polyline.layer}`,
        layer: polyline.layer,
        dxfHandle: polyline.handle,
      },
      geometry: {
        type: "Polygon",
        coordinates: [geoCoords],
      },
    };
  });

  return {
    type: "FeatureCollection",
    features,
  };
}

/**
 * Full pipeline: Parse DXF and convert to GeoJSON
 * @param {string} dxfContent - Raw DXF file content
 * @param {string} plotsLayerName - Layer to extract plots from (null for all closed polylines)
 * @param {object} geoBounds - { sw: {lng, lat}, ne: {lng, lat} }
 * @param {string} borderLayerName - Optional layer to use for bounds calculation
 * @returns {object} { geojson, layers, bounds, polylineCount }
 */
export function convertDxfToGeoJSON(
  dxfContent,
  plotsLayerName,
  geoBounds,
  borderLayerName = null
) {
  // Parse DXF
  const dxf = parseDxfFile(dxfContent);

  // Get available layers
  const layers = getDxfLayers(dxf);

  // Get DXF bounds - use border layer if specified, otherwise use all entities
  const dxfBounds = borderLayerName
    ? getDxfBoundsFromLayer(dxf, borderLayerName)
    : getDxfBounds(dxf);

  if (!dxfBounds) {
    throw new Error("Could not determine DXF bounds");
  }

  // Extract polylines from plots layer
  const polylines = extractPolylinesFromLayer(dxf, plotsLayerName);

  // Filter to only closed polylines for plots
  const closedPolylines = polylines.filter(
    (p) => p.closed || p.vertices.length >= 4
  );

  // Convert to GeoJSON
  const geojson = polylinesToGeoJSON(closedPolylines, dxfBounds, geoBounds);

  // Extract border layer if specified
  let borderGeoJSON = null;
  if (borderLayerName && borderLayerName !== plotsLayerName) {
    const borderPolylines = extractPolylinesFromLayer(dxf, borderLayerName);
    // Include all polylines from border layer (closed and open)
    const allBorderPolylines = borderPolylines.filter(
      (p) => p.vertices.length >= 2
    );
    if (allBorderPolylines.length > 0) {
      borderGeoJSON = polylinesToGeoJSON(
        allBorderPolylines,
        dxfBounds,
        geoBounds
      );
    }
  }

  return {
    geojson,
    borderGeoJSON, // Border layer GeoJSON for highlighting
    layers,
    dxfBounds,
    polylineCount: closedPolylines.length,
    totalEntities: dxf.entities?.length || 0,
  };
}

/**
 * Preview DXF file - get layers and bounds without full conversion
 * @param {string} dxfContent - Raw DXF file content
 * @returns {object} { layers, bounds, entityCounts }
 */
export function previewDxfFile(dxfContent) {
  const dxf = parseDxfFile(dxfContent);
  const layers = getDxfLayers(dxf);
  const bounds = getDxfBounds(dxf);

  // Count entities per layer
  const entityCounts = {};
  let closedPolylineCount = 0;

  if (dxf.entities) {
    for (const entity of dxf.entities) {
      const layer = entity.layer || "0";
      entityCounts[layer] = (entityCounts[layer] || 0) + 1;

      if (
        (entity.type === "LWPOLYLINE" || entity.type === "POLYLINE") &&
        (entity.shape || entity.flags === 1)
      ) {
        closedPolylineCount++;
      }
    }
  }

  return {
    layers,
    bounds,
    entityCounts,
    closedPolylineCount,
    totalEntities: dxf.entities?.length || 0,
  };
}
