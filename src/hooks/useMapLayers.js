import { useEffect } from "react";

/**
 * Custom hook for managing map layer visibility
 * @param {object} mapInstanceRef - Reference to map instance
 * @param {string} mapType - Current map type ('satellite' or 'street')
 * @param {object} imageLayerRef - Reference to image layer (optional)
 */
export function useMapLayers(mapInstanceRef, mapType, imageLayerRef = null) {
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Always show base layers - image will overlay on top
    // This ensures map is always visible even if image fails to load
    const layers = mapInstanceRef.current.getLayers().getArray();
    layers.forEach((layer) => {
      const name = layer.get("name");
      if (name === "satellite") {
        // Show satellite if mapType is satellite
        layer.setVisible(mapType === "satellite");
      } else if (name === "street") {
        // Show street if mapType is street
        layer.setVisible(mapType === "street");
      }
    });
  }, [mapInstanceRef, mapType, imageLayerRef]);
}
