import Map from "ol/Map";
import View from "ol/View";
import { defaults as defaultControls } from "ol/control";
import GeoJSON from "ol/format/GeoJSON";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import "ol/ol.css";
import { fromLonLat, toLonLat } from "ol/proj";
import VectorSource from "ol/source/Vector";
import XYZ from "ol/source/XYZ";
import { Fill, Stroke, Style } from "ol/style";
import { memo, useCallback, useEffect, useRef, useState } from "react";

import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  PLOT_STATUS,
  STATUS_COLORS,
} from "../constants/mapConstants";
import { mergeGeoJSONWithOverrides } from "../utils/geojson";
import { CenterButton } from "./CenterButton";
import { DxfUploadModal } from "./DxfUploadModal";
import { EmptyState } from "./EmptyState";
import { LayerSwitcher } from "./LayerSwitcher";
import { PlotPopup } from "./PlotPopup";
import { Sidebar } from "./Sidebar";

// Style function for plots
function getPlotStyle(feature, selected = false) {
  const status = feature.get("status") || PLOT_STATUS.AVAILABLE;
  const colors = STATUS_COLORS[status] || STATUS_COLORS[PLOT_STATUS.AVAILABLE];
  const isSelected = selected;

  return new Style({
    fill: new Fill({
      color: isSelected ? colors.hoverFill : colors.fill,
    }),
    stroke: new Stroke({
      color: colors.stroke,
      width: isSelected ? 3 : 2,
    }),
  });
}

export const MapContainer = memo(function MapContainer() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const vectorSourceRef = useRef(null);
  const vectorLayerRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [popupPosition, setPopupPosition] = useState(null);
  const [geojsonData, setGeojsonData] = useState(null);
  const [plotOverrides, setPlotOverrides] = useState({});
  const [mapType, setMapType] = useState("satellite");
  const [dxfModalOpen, setDxfModalOpen] = useState(false);
  const [siteConfig, setSiteConfig] = useState({
    name: "",
    center: DEFAULT_CENTER,
  });

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create vector source for plots
    const vectorSource = new VectorSource();
    vectorSourceRef.current = vectorSource;

    // Create vector layer with style
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => getPlotStyle(feature, false),
    });
    vectorLayerRef.current = vectorLayer;

    // Create satellite tile layer
    const satelliteLayer = new TileLayer({
      source: new XYZ({
        url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
        maxZoom: 22,
      }),
      visible: true,
      properties: { name: "satellite" },
    });

    // Create street tile layer
    const streetLayer = new TileLayer({
      source: new XYZ({
        url: "https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        maxZoom: 19,
      }),
      visible: false,
      properties: { name: "street" },
    });

    // Create map
    const map = new Map({
      target: mapRef.current,
      layers: [satelliteLayer, streetLayer, vectorLayer],
      view: new View({
        center: fromLonLat(DEFAULT_CENTER),
        zoom: DEFAULT_ZOOM,
        maxZoom: 22,
        minZoom: 5,
      }),
      controls: defaultControls({
        zoom: true,
        rotate: false,
        attribution: false,
      }),
    });

    mapInstanceRef.current = map;

    // Handle click on map
    map.on("click", (event) => {
      const feature = map.forEachFeatureAtPixel(event.pixel, (f) => f);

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
        vectorLayer.setStyle((f) => getPlotStyle(f, f === feature));
      } else {
        setSelectedPlot(null);
        setPopupPosition(null);
        vectorLayer.setStyle((f) => getPlotStyle(f, false));
      }
    });

    // Change cursor on hover
    map.on("pointermove", (event) => {
      const pixel = map.getEventPixel(event.originalEvent);
      const hit = map.hasFeatureAtPixel(pixel);
      map.getTarget().style.cursor = hit ? "pointer" : "";
    });

    return () => {
      map.setTarget(null);
      mapInstanceRef.current = null;
    };
  }, []);

  // Update map type
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const layers = mapInstanceRef.current.getLayers().getArray();
    layers.forEach((layer) => {
      const name = layer.get("name");
      if (name === "satellite") {
        layer.setVisible(mapType === "satellite");
      } else if (name === "street") {
        layer.setVisible(mapType === "street");
      }
    });
  }, [mapType]);

  // Update vector source when geojsonData or overrides change
  useEffect(() => {
    if (!vectorSourceRef.current || !geojsonData) return;

    const mergedData = mergeGeoJSONWithOverrides(geojsonData, plotOverrides);
    loadGeoJSON(vectorSourceRef.current, mergedData);

    // Reset selection style
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setStyle((f) => getPlotStyle(f, false));
    }
  }, [geojsonData, plotOverrides]);

  // Load GeoJSON into vector source
  function loadGeoJSON(source, data) {
    source.clear();
    const features = new GeoJSON().readFeatures(data, {
      featureProjection: "EPSG:3857",
    });
    source.addFeatures(features);
  }

  // Center map on site
  const centerOnSite = useCallback(() => {
    if (!mapInstanceRef.current || !vectorSourceRef.current) return;

    const extent = vectorSourceRef.current.getExtent();
    if (extent && extent[0] !== Infinity) {
      mapInstanceRef.current.getView().fit(extent, {
        padding: [50, 50, 50, 50],
        duration: 500,
      });
    }
  }, []);

  // Handle DXF conversion result
  const handleDxfConvert = useCallback(
    (data) => {
      setGeojsonData(data);
      setPlotOverrides({});
      setSelectedPlot(null);
      setPopupPosition(null);
      setSiteConfig((prev) => ({
        ...prev,
        name: prev.name || "Imported Site",
      }));

      // Center on new data after a short delay
      setTimeout(() => {
        centerOnSite();
      }, 100);
    },
    [centerOnSite]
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

  // Close popup
  const closePopup = useCallback(() => {
    setSelectedPlot(null);
    setPopupPosition(null);
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setStyle((f) => getPlotStyle(f, false));
    }
  }, []);

  // Get plots list for sidebar
  const plots =
    geojsonData?.features?.map((f) => ({
      id: f.id,
      ...f.properties,
      ...plotOverrides[f.id],
    })) || [];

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

      {/* Layer Switcher */}
      <LayerSwitcher mapType={mapType} onMapTypeChange={setMapType} />

      {/* Center Button */}
      {geojsonData && <CenterButton onClick={centerOnSite} />}

      {/* Empty State */}
      {!geojsonData && (
        <EmptyState onOpenSidebar={() => setSidebarOpen(true)} />
      )}
    </div>
  );
});
