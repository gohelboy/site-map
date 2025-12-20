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

    const hasImage = imageLayerRef?.current?.getVisible();

    const layers = mapInstanceRef.current.getLayers().getArray();
    layers.forEach((layer) => {
      const name = layer.get("name");
      if (name === "satellite") {
        // Show satellite only if no image and mapType is satellite
        layer.setVisible(mapType === "satellite" && !hasImage);
      } else if (name === "street") {
        // Show street only if no image and mapType is street
        layer.setVisible(mapType === "street" && !hasImage);
      }
    });
  }, [mapInstanceRef, mapType, imageLayerRef]);
}
