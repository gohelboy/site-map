import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_ZOOM,
  FIT_BOUNDS_PADDING,
  MAP_OPTIONS,
} from "../constants/mapConstants";
import { useMap } from "../hooks/useMap";
import { useSvgPlots } from "../hooks/useSvgPlots";
import { svgToLatLng, createLatLngBounds } from "../utils/coordinates";
import { PlotInfoCard } from "./PlotInfoCard";
import { Sidebar } from "./Sidebar";
import { SitePlanOverlay } from "./SitePlanOverlay";
import { EmptyState } from "./EmptyState";
import { CenterButton } from "./CenterButton";

/**
 * Main Map component
 * Manages site configuration, plot selection, and map display
 */
export function Map() {
  const { isLoaded } = useMap();
  const [selectedPlotId, setSelectedPlotId] = useState(null);
  const [map, setMap] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [plotOverrides, setPlotOverrides] = useState({});

  // Auto-extract plot geometry from SVG
  const {
    svgContent,
    svgViewBox,
    plots: autoPlots,
    loading,
  } = useSvgPlots(siteConfig.svgUrl);

  // Merge auto-detected plots with user overrides
  const plots = autoPlots.map((plot) => ({
    ...plot,
    ...plotOverrides[plot.id],
  }));

  const activeViewBox = svgViewBox || siteConfig.viewBox;
  const selectedPlot = plots.find((p) => p.id === selectedPlotId) || null;

  // Calculate popup position
  const popupPosition = selectedPlot
    ? svgToLatLng(selectedPlot.svgRect, activeViewBox, siteConfig.bounds)
    : null;

  // Fit map to site bounds
  const fitToSite = useCallback(() => {
    if (!map || !siteConfig.bounds) return;
    const bounds = createLatLngBounds(siteConfig.bounds);
    if (bounds) {
      map.fitBounds(bounds, FIT_BOUNDS_PADDING);
    }
  }, [map, siteConfig.bounds]);

  // Auto-fit when SVG is loaded or bounds change
  useEffect(() => {
    if (siteConfig.svgUrl && map) {
      const timer = setTimeout(fitToSite, 100);
      return () => clearTimeout(timer);
    }
  }, [siteConfig.svgUrl, siteConfig.bounds, map, fitToSite]);

  // Handle plot updates from sidebar
  const handlePlotUpdate = useCallback((plotId, updates) => {
    setPlotOverrides((prev) => ({
      ...prev,
      [plotId]: { ...prev[plotId], ...updates },
    }));
  }, []);

  // Handle plot selection
  const handlePlotClick = useCallback((plot) => {
    setSelectedPlotId(plot?.id ?? null);
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedPlotId(null);
  }, []);

  if (!isLoaded) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-600 animate-pulse">Loading Map...</p>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <Sidebar
        siteConfig={siteConfig}
        onSiteConfigChange={setSiteConfig}
        plots={plots}
        onPlotUpdate={handlePlotUpdate}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        svgContent={svgContent}
        svgViewBox={svgViewBox}
        onCenterMap={fitToSite}
      />

      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={siteConfig.center}
        zoom={DEFAULT_ZOOM}
        options={MAP_OPTIONS}
        onClick={clearSelection}
        onLoad={setMap}
      >
        {siteConfig.svgUrl && !loading && (
          <SitePlanOverlay
            map={map}
            bounds={siteConfig.bounds}
            plots={plots}
            selectedPlotId={selectedPlotId}
            onPlotClick={handlePlotClick}
            viewBox={siteConfig.viewBox}
            svgContent={svgContent}
            svgViewBox={svgViewBox}
          />
        )}

        {selectedPlot && popupPosition && (
          <InfoWindow
            position={popupPosition}
            onCloseClick={clearSelection}
            options={{
              pixelOffset: new window.google.maps.Size(0, 5),
              maxWidth: 360,
            }}
          >
            <PlotInfoCard
              plot={selectedPlot}
              bounds={siteConfig.bounds}
              viewBox={activeViewBox}
            />
          </InfoWindow>
        )}
      </GoogleMap>

      {siteConfig.svgUrl && <CenterButton onClick={fitToSite} />}
      {!siteConfig.svgUrl && <EmptyState />}
    </div>
  );
}
