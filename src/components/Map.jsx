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
import { ImageUploadModal } from "./ImageUploadModal";
import { EmptyState } from "./EmptyState";
import { LayerSwitcher } from "./LayerSwitcher";
import { PlotPopup } from "./PlotPopup";
import { Sidebar } from "./Sidebar";

export const MapContainer = memo(function MapContainer() {
  const mapRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mapType, setMapType] = useState("satellite");
  const [dxfModalOpen, setDxfModalOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [geojsonData, setGeojsonData] = useState(null);
  const [plotOverrides, setPlotOverrides] = useState({});
  const [imageData, setImageData] = useState(null); // { url, bounds, geoBounds }
  const [dxfBounds, setDxfBounds] = useState(null); // Store original DXF bounds for transformation
  const [siteConfig, setSiteConfig] = useState({
    name: "",
    center: [70.36553, 20.90935],
  });

  // Initialize map using custom hook
  const { mapInstanceRef, vectorSourceRef, vectorLayerRef } = useMap(mapRef);

  // Handle plot selection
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
      // DXF modal returns GeoJSON and geoBounds
      if (data.geojson) {
        setGeojsonData(data.geojson);
      }

      // Store original bounds from DXF conversion for coordinate adjustment
      if (data.geoBounds) {
        setDxfBounds(data.geoBounds);
      }

      setPlotOverrides({});
      closePopup();
      setSiteConfig((prev) => ({
        ...prev,
        name: prev.name || "Imported Site",
      }));

      // Center on new data after a short delay to ensure map is ready
      setTimeout(centerOnSite, 100);
    },
    [centerOnSite, closePopup]
  );

  // Handle image coordinate update
  const handleImageBoundsUpdate = useCallback(
    (newGeoBounds) => {
      if (imageData) {
        setImageData({
          ...imageData,
          geoBounds: newGeoBounds,
        });
      }
    },
    [imageData]
  );

  // Handle DXF coordinate update (transform GeoJSON)
  const handleDxfBoundsUpdate = useCallback(
    (newGeoBounds) => {
      if (!geojsonData || !dxfBounds) return;

      // Calculate transformation scale and offset
      const oldWidth = dxfBounds.ne.lng - dxfBounds.sw.lng;
      const oldHeight = dxfBounds.ne.lat - dxfBounds.sw.lat;
      const newWidth = newGeoBounds.ne.lng - newGeoBounds.sw.lng;
      const newHeight = newGeoBounds.ne.lat - newGeoBounds.sw.lat;

      const scaleX = newWidth / oldWidth;
      const scaleY = newHeight / oldHeight;

      const offsetX = newGeoBounds.sw.lng - dxfBounds.sw.lng;
      const offsetY = newGeoBounds.sw.lat - dxfBounds.sw.lat;

      // Transform all coordinates in GeoJSON
      const transformedFeatures = geojsonData.features.map((feature) => {
        if (feature.geometry.type === "Polygon") {
          const transformedCoordinates = feature.geometry.coordinates.map(
            (ring) =>
              ring.map((coord) => [
                (coord[0] - dxfBounds.sw.lng) * scaleX + newGeoBounds.sw.lng,
                (coord[1] - dxfBounds.sw.lat) * scaleY + newGeoBounds.sw.lat,
              ])
          );
          return {
            ...feature,
            geometry: {
              ...feature.geometry,
              coordinates: transformedCoordinates,
            },
          };
        }
        return feature;
      });

      setGeojsonData({
        ...geojsonData,
        features: transformedFeatures,
      });

      // Update stored bounds
      setDxfBounds(newGeoBounds);
    },
    [geojsonData, dxfBounds]
  );

  // Handle image upload (image-only mode)
  const handleImageUpload = useCallback((data) => {
    setImageData(data);
    setSiteConfig((prev) => ({
      ...prev,
      name: prev.name || "Site Plan",
    }));
  }, []);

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
        onToggle={() => setSidebarOpen((prev) => !prev)}
        onOpenDxfModal={() => setDxfModalOpen(true)}
        onOpenImageModal={() => setImageModalOpen(true)}
        onCenterMap={centerOnSite}
        geojsonData={geojsonData}
        imageData={imageData}
        dxfBounds={dxfBounds}
        onImageBoundsUpdate={handleImageBoundsUpdate}
        onDxfBoundsUpdate={handleDxfBoundsUpdate}
      />

      {/* DXF Upload Modal */}
      <DxfUploadModal
        isOpen={dxfModalOpen}
        onClose={() => setDxfModalOpen(false)}
        onConvert={handleDxfConvert}
        imageData={imageData}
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
      {(geojsonData || imageData) && <CenterButton onClick={centerOnSite} />}

      {/* Empty State */}
      {!geojsonData && !imageData && (
        <EmptyState onOpenSidebar={() => setSidebarOpen(true)} />
      )}
    </div>
  );
});
