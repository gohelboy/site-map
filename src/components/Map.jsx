import "ol/ol.css";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMap } from "../hooks/useMap";
import { usePlotSelection } from "../hooks/usePlotSelection";
import { useMapLayers } from "../hooks/useMapLayers";
import { useImageLayer } from "../hooks/useImageLayer";
import { mergeGeoJSONWithOverrides } from "../utils/geojson";
import { loadGeoJSONToSource, centerMapOnSource } from "../utils/mapUtils";
import { transformGeoJSON } from "../utils/coordinates";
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
  const [imageData, setImageData] = useState(null);
  const [dxfBounds, setDxfBounds] = useState(null);
  const [borderGeoJSON, setBorderGeoJSON] = useState(null);
  const [siteConfig, setSiteConfig] = useState({ name: "" });

  // Initialize map using custom hook
  const {
    mapInstanceRef,
    vectorSourceRef,
    vectorLayerRef,
    borderSourceRef,
    borderLayerRef,
  } = useMap(mapRef);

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
      if (data.geojson) setGeojsonData(data.geojson);
      if (data.geoBounds) setDxfBounds(data.geoBounds);

      if (data.borderGeoJSON) {
        setBorderGeoJSON(data.borderGeoJSON);
        if (borderSourceRef.current) {
          loadGeoJSONToSource(borderSourceRef.current, data.borderGeoJSON);
        }
      } else if (borderSourceRef.current) {
        setBorderGeoJSON(null);
        borderSourceRef.current.clear();
      }

      setPlotOverrides({});
      closePopup();
      setSiteConfig((prev) => ({
        ...prev,
        name: prev.name || "Imported Site",
      }));
      setTimeout(centerOnSite, 100);
    },
    [centerOnSite, closePopup, borderSourceRef]
  );

  const handleImageBoundsUpdate = useCallback(
    (newGeoBounds) => {
      if (imageData) setImageData({ ...imageData, geoBounds: newGeoBounds });
    },
    [imageData]
  );

  // Handle DXF coordinate update (transform GeoJSON)
  const handleDxfBoundsUpdate = useCallback(
    (newGeoBounds) => {
      if (!geojsonData || !dxfBounds) return;

      // Transform plots and border GeoJSON
      setGeojsonData(transformGeoJSON(geojsonData, dxfBounds, newGeoBounds));

      if (borderGeoJSON && borderSourceRef.current) {
        const transformedBorder = transformGeoJSON(
          borderGeoJSON,
          dxfBounds,
          newGeoBounds
        );
        setBorderGeoJSON(transformedBorder);
        loadGeoJSONToSource(borderSourceRef.current, transformedBorder);
      }

      setDxfBounds(newGeoBounds);
    },
    [geojsonData, borderGeoJSON, dxfBounds, borderSourceRef]
  );

  const handleImageUpload = useCallback((data) => {
    setImageData(data);
    setSiteConfig((prev) => ({ ...prev, name: prev.name || "Site Plan" }));
  }, []);

  const handlePlotUpdate = useCallback((plotId, updates) => {
    setPlotOverrides((prev) => ({
      ...prev,
      [plotId]: { ...prev[plotId], ...updates },
    }));
  }, []);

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
      {/* Plot Popup - Outside map, top-right */}
      {selectedPlot && popupPosition && (
        <PlotPopup
          plot={selectedPlot}
          position={popupPosition}
          onClose={closePopup}
        />
      )}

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
