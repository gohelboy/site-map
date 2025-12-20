import "ol/ol.css";
import { memo, useCallback, useRef, useState } from "react";

import { useMap } from "../hooks/useMap";
import { useMapLayers } from "../hooks/useMapLayers";
import { useImageLayer } from "../hooks/useImageLayer";
import { centerMapOnSource } from "../utils/mapUtils";
import { CenterButton } from "./CenterButton";
import { ImageUploadModal } from "./ImageUploadModal";
import { EmptyState } from "./EmptyState";
import { LayerSwitcher } from "./LayerSwitcher";
import { Sidebar } from "./Sidebar";

export const MapContainer = memo(function MapContainer() {
  const mapRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mapType, setMapType] = useState("satellite");
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageData, setImageData] = useState(null); // { url, bounds, geoBounds }
  const [siteConfig, setSiteConfig] = useState({
    name: "",
    center: [70.36553, 20.90935],
  });

  // Initialize map using custom hook
  const { mapInstanceRef, vectorSourceRef, vectorLayerRef } = useMap(mapRef);

  // Plot selection disabled for now (image-only mode)
  // const { selectedPlot, popupPosition, handleMapClick, closePopup } =
  //   usePlotSelection(vectorLayerRef, mapInstanceRef);

  // Manage image layer
  const imageLayerRef = useImageLayer(mapInstanceRef, imageData);

  // Manage map layers
  useMapLayers(mapInstanceRef, mapType, imageLayerRef);

  // Map event handlers disabled for image-only mode
  // useEffect(() => {
  //   if (!mapInstanceRef.current) return;
  //   const map = mapInstanceRef.current;
  //   map.on("click", handleMapClick);
  //   map.on("pointermove", (event) => {
  //     const pixel = map.getEventPixel(event.originalEvent);
  //     const hit = map.hasFeatureAtPixel(pixel);
  //     map.getTarget().style.cursor = hit ? "pointer" : "";
  //   });
  //   return () => {
  //     map.un("click", handleMapClick);
  //   };
  // }, [mapInstanceRef, handleMapClick]);

  // Center map on site
  const centerOnSite = useCallback(() => {
    centerMapOnSource(
      mapInstanceRef.current,
      vectorSourceRef.current,
      imageLayerRef
    );
  }, [mapInstanceRef, vectorSourceRef, imageLayerRef]);

  // Handle image upload
  const handleImageUpload = useCallback(
    (data) => {
      console.log("Image upload data:", data);
      setImageData(data);
      setSiteConfig((prev) => ({
        ...prev,
        name: prev.name || "Site Plan",
      }));

      // Center on image after image layer is set up
      // The useImageLayer hook will handle centering automatically
    },
    [centerOnSite, mapInstanceRef, imageLayerRef]
  );

  return (
    <div className="relative h-full w-full">
      {/* Sidebar */}
      <Sidebar
        siteConfig={siteConfig}
        onSiteConfigChange={setSiteConfig}
        plots={[]}
        onPlotUpdate={() => {}}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onOpenDxfModal={() => setImageModalOpen(true)}
        onCenterMap={centerOnSite}
        geojsonData={null}
      />

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageUpload={handleImageUpload}
      />

      {/* Map Container */}
      <div
        ref={mapRef}
        className="h-full w-full"
        style={{ background: "#1a1a2e" }}
      />

      {/* Plot Popup - Disabled for image-only mode */}
      {/* {selectedPlot && popupPosition && (
        <PlotPopup
          plot={selectedPlot}
          position={popupPosition}
          onClose={closePopup}
        />
      )} */}

      {/* Layer Switcher - Hide when image is shown */}
      {!imageData && (
        <LayerSwitcher mapType={mapType} onMapTypeChange={setMapType} />
      )}

      {/* Center Button */}
      {imageData && <CenterButton onClick={centerOnSite} />}

      {/* Empty State */}
      {!imageData && <EmptyState onOpenSidebar={() => setSidebarOpen(true)} />}
    </div>
  );
});
