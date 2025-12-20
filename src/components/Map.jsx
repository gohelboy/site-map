import "ol/ol.css";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMap } from "../hooks/useMap";
import { usePlotSelection } from "../hooks/usePlotSelection";
import { useMapLayers } from "../hooks/useMapLayers";
import { useImageLayer } from "../hooks/useImageLayer";
import { mergeGeoJSONWithOverrides } from "../utils/geojson";
import { loadGeoJSONToSource, centerMapOnSource } from "../utils/mapUtils";
import { createPlotStyle } from "../utils/plotStyle";
import { CenterButton } from "./CenterButton";
import { DxfUploadModal } from "./DxfUploadModal";
import { EmptyState } from "./EmptyState";
import { LayerSwitcher } from "./LayerSwitcher";
import { PlotPopup } from "./PlotPopup";
import { Sidebar } from "./Sidebar";

export const MapContainer = memo(function MapContainer() {
  const mapRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [geojsonData, setGeojsonData] = useState(null);
  const [plotOverrides, setPlotOverrides] = useState({});
  const [mapType, setMapType] = useState("satellite");
  const [dxfModalOpen, setDxfModalOpen] = useState(false);
  const [imageData, setImageData] = useState(null); // { url, bounds, geoBounds }
  const [siteConfig, setSiteConfig] = useState({
    name: "",
    center: [70.36553, 20.90935],
  });

  // Initialize map using custom hook
  const { mapInstanceRef, vectorSourceRef, vectorLayerRef } = useMap(mapRef);

  // Handle plot selection using custom hook
  const { selectedPlot, popupPosition, handleMapClick, closePopup } =
    usePlotSelection(vectorLayerRef, mapInstanceRef);

  // Manage image layer
  const imageLayerRef = useImageLayer(mapInstanceRef, imageData);

  // Manage map layers
  useMapLayers(mapInstanceRef, mapType, imageLayerRef);

  // Setup map event handlers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // Handle click on map
    map.on("click", handleMapClick);

    // Change cursor on hover
    map.on("pointermove", (event) => {
      const pixel = map.getEventPixel(event.originalEvent);
      const hit = map.hasFeatureAtPixel(pixel);
      map.getTarget().style.cursor = hit ? "pointer" : "";
    });

    return () => {
      map.un("click", handleMapClick);
    };
  }, [mapInstanceRef, handleMapClick]);

  // Update vector source when geojsonData or overrides change
  useEffect(() => {
    if (!vectorSourceRef.current || !geojsonData) return;

    const mergedData = mergeGeoJSONWithOverrides(geojsonData, plotOverrides);
    loadGeoJSONToSource(vectorSourceRef.current, mergedData);

    // Reset selection style
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setStyle((f) => createPlotStyle(f, false));
    }
  }, [geojsonData, plotOverrides, vectorSourceRef, vectorLayerRef]);

  // Center map on site
  const centerOnSite = useCallback(() => {
    centerMapOnSource(
      mapInstanceRef.current,
      vectorSourceRef.current,
      imageLayerRef
    );
  }, [mapInstanceRef, vectorSourceRef, imageLayerRef]);

  // Handle DXF conversion result
  const handleDxfConvert = useCallback(
    (data) => {
      // Handle both old format (just geojson) and new format (object with geojson, imageUrl, etc.)
      if (data.geojson) {
        setGeojsonData(data.geojson);
        if (data.imageUrl && data.geoBounds) {
          setImageData({
            url: data.imageUrl,
            bounds: data.imageBounds,
            geoBounds: data.geoBounds,
          });
        } else {
          setImageData(null);
        }
      } else {
        // Legacy format - just GeoJSON
        setGeojsonData(data);
        setImageData(null);
      }

      setPlotOverrides({});
      closePopup();
      setSiteConfig((prev) => ({
        ...prev,
        name: prev.name || "Imported Site",
      }));

      // Center on new data after a short delay
      setTimeout(() => {
        centerOnSite();
      }, 100);
    },
    [centerOnSite, closePopup]
  );

  // Handle plot update from sidebar
  const handlePlotUpdate = useCallback((plotId, updates) => {
    setPlotOverrides((prev) => ({
      ...prev,
      [plotId]: {
        ...prev[plotId],
        ...updates,
      },
    }));
  }, []);

  // Get plots list for sidebar (memoized for performance)
  const plots = useMemo(() => {
    if (!geojsonData?.features) return [];
    return geojsonData.features.map((f) => ({
      id: f.id,
      ...f.properties,
      ...plotOverrides[f.id],
    }));
  }, [geojsonData, plotOverrides]);

  return (
    <div className="relative h-full w-full">
      {/* Sidebar */}
      <Sidebar
        siteConfig={siteConfig}
        onSiteConfigChange={setSiteConfig}
        plots={plots}
        onPlotUpdate={handlePlotUpdate}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onOpenDxfModal={() => setDxfModalOpen(true)}
        onCenterMap={centerOnSite}
        geojsonData={geojsonData}
      />

      {/* DXF Upload Modal */}
      <DxfUploadModal
        isOpen={dxfModalOpen}
        onClose={() => setDxfModalOpen(false)}
        onConvert={handleDxfConvert}
      />

      {/* Map Container */}
      <div
        ref={mapRef}
        className="h-full w-full"
        style={{ background: "#1a1a2e" }}
      />

      {/* Plot Popup */}
      {selectedPlot && popupPosition && (
        <PlotPopup
          plot={selectedPlot}
          position={popupPosition}
          onClose={closePopup}
        />
      )}

      {/* Layer Switcher - Hide when image is shown */}
      {!imageData && (
        <LayerSwitcher mapType={mapType} onMapTypeChange={setMapType} />
      )}

      {/* Center Button */}
      {geojsonData && <CenterButton onClick={centerOnSite} />}

      {/* Empty State */}
      {!geojsonData && (
        <EmptyState onOpenSidebar={() => setSidebarOpen(true)} />
      )}
    </div>
  );
});
