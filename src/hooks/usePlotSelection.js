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

      // Only check features from the plots layer (not border layer)
      const plotsSource = vectorLayerRef.current.getSource();
      if (!plotsSource) return;

      // Find feature only from plots layer
      let clickedFeature = null;
      mapInstanceRef.current.forEachFeatureAtPixel(
        event.pixel,
        (feature) => {
          // Only select if feature belongs to plots layer and has an id (plots have ids)
          if (
            plotsSource.hasFeature(feature) &&
            feature.getId() !== undefined
          ) {
            clickedFeature = feature;
            return true; // Stop iteration
          }
          return false; // Continue checking
        },
        {
          layerFilter: (layer) => {
            // Only check the plots layer
            return layer === vectorLayerRef.current;
          },
        }
      );

      if (clickedFeature) {
        const props = clickedFeature.getProperties();
        // Double check: only show popup if it has plot properties (id and title)
        // Border layer features won't have these properties
        if (props.id && props.title) {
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
            createPlotStyle(f, f === clickedFeature)
          );
        }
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
