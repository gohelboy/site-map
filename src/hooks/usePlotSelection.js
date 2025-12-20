import { useState, useCallback } from "react";
import { toLonLat } from "ol/proj";
import { createPlotStyle } from "../utils/plotStyle";

/**
 * Custom hook for managing plot selection
 * @param {object} vectorLayerRef - Reference to vector layer
 * @param {object} mapInstanceRef - Reference to map instance
 * @returns {object} Selection state and handlers
 */
export function usePlotSelection(vectorLayerRef, mapInstanceRef) {
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [popupPosition, setPopupPosition] = useState(null);

  const handleMapClick = useCallback(
    (event) => {
      if (!mapInstanceRef.current || !vectorLayerRef.current) return;

      const feature = mapInstanceRef.current.forEachFeatureAtPixel(
        event.pixel,
        (f) => f
      );

      if (feature) {
        const props = feature.getProperties();
        setSelectedPlot({
          id: props.id,
          title: props.title,
          status: props.status,
          price: props.price,
          size: props.size,
          description: props.description,
        });

        // Get popup position
        const coordinates = toLonLat(event.coordinate);
        setPopupPosition(coordinates);

        // Update style for selected feature
        vectorLayerRef.current.setStyle((f) =>
          createPlotStyle(f, f === feature)
        );
      } else {
        setSelectedPlot(null);
        setPopupPosition(null);
        vectorLayerRef.current.setStyle((f) => createPlotStyle(f, false));
      }
    },
    [vectorLayerRef, mapInstanceRef]
  );

  const closePopup = useCallback(() => {
    setSelectedPlot(null);
    setPopupPosition(null);
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setStyle((f) => createPlotStyle(f, false));
    }
  }, [vectorLayerRef]);

  return {
    selectedPlot,
    popupPosition,
    handleMapClick,
    closePopup,
  };
}
