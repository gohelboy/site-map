import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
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

// Map container style - memoized to prevent re-renders
const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

/**
 * Main Map component with performance optimizations
 */
export const Map = memo(function Map() {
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

  // Merge auto-detected plots with user overrides - memoized
  const plots = useMemo(() => {
    return autoPlots.map((plot) => ({
      ...plot,
      ...plotOverrides[plot.id],
    }));
  }, [autoPlots, plotOverrides]);

  const activeViewBox = svgViewBox || siteConfig.viewBox;

  // Find selected plot - memoized
  const selectedPlot = useMemo(() => {
    return plots.find((p) => p.id === selectedPlotId) || null;
  }, [plots, selectedPlotId]);

  // Calculate popup position - memoized
  const popupPosition = useMemo(() => {
    return selectedPlot
      ? svgToLatLng(selectedPlot.svgRect, activeViewBox, siteConfig.bounds)
      : null;
  }, [selectedPlot, activeViewBox, siteConfig.bounds]);

  // Fit map to site bounds - memoized callback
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

  // Handle plot updates from sidebar - stable callback
  const handlePlotUpdate = useCallback((plotId, updates) => {
    setPlotOverrides((prev) => ({
      ...prev,
      [plotId]: { ...prev[plotId], ...updates },
    }));
  }, []);

  // Handle plot selection - stable callback
  const handlePlotClick = useCallback((plot) => {
    setSelectedPlotId(plot?.id ?? null);
  }, []);

  // Clear selection - stable callback
  const clearSelection = useCallback(() => {
    setSelectedPlotId(null);
  }, []);

  // Toggle sidebar - stable callback
  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  // Memoized InfoWindow options
  const infoWindowOptions = useMemo(() => {
    if (!window.google?.maps) return { maxWidth: 360 };
    return {
      pixelOffset: new window.google.maps.Size(0, 5),
      maxWidth: 360,
    };
  }, []);

  // Loading state
  if (!isLoaded) {
    return <LoadingScreen />;
  }

  const showOverlay = siteConfig.svgUrl && !loading;

  return (
    <div className="relative h-full">
      <Sidebar
        siteConfig={siteConfig}
        onSiteConfigChange={setSiteConfig}
        plots={plots}
        onPlotUpdate={handlePlotUpdate}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        svgContent={svgContent}
        svgViewBox={svgViewBox}
        onCenterMap={fitToSite}
      />

      <GoogleMap
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={siteConfig.center}
        zoom={DEFAULT_ZOOM}
        options={MAP_OPTIONS}
        onClick={clearSelection}
        onLoad={setMap}
      >
        {showOverlay && (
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
            options={infoWindowOptions}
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
});

/**
 * Loading screen component
 */
function LoadingScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-linear-to-br from-gray-50 to-gray-100">
      <div className="relative">
        {/* Animated logo */}
        <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30 animate-pulse">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
            />
          </svg>
        </div>
        {/* Loading ring */}
        <div className="absolute inset-0 w-20 h-20 rounded-2xl border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
      </div>
      <h2 className="mt-6 text-xl font-bold text-gray-900">PlotMap</h2>
      <p className="text-sm text-gray-500 mt-1">Loading map...</p>
    </div>
  );
}
