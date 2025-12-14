import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { useState } from "react";
import {
  DEFAULT_CENTER,
  MAP_OPTIONS,
  PLOTS_DATA,
  SITE_BOUNDS,
  SITE_PLAN_SVG_URL,
  SITE_PLAN_VIEWBOX,
} from "../constants/mapConstants";
import { useMap } from "../hooks/useMap";
import { useSvgPlots } from "../hooks/useSvgPlots";
import { PlotInfoCard } from "./PlotInfoCard";
import { SitePlanOverlay } from "./SitePlanOverlay";

// Convert SVG rect position to lat/lng for popup placement
function getPopupPosition(plot, viewBox, bounds) {
  if (!plot?.svgRect) return null;

  const vbParts = viewBox.split(" ").map(Number);
  const vbWidth = vbParts[2] || 1000;
  const vbHeight = vbParts[3] || 1000;

  const { x, y, width } = plot.svgRect;
  const centerX = x + width / 2;
  const topY = y;

  const lngRange = bounds.east - bounds.west;
  const latRange = bounds.north - bounds.south;

  return {
    lat: bounds.north - (topY / vbHeight) * latRange,
    lng: bounds.west + (centerX / vbWidth) * lngRange,
  };
}

export function Map() {
  const { isLoaded } = useMap();
  const [selectedPlotId, setSelectedPlotId] = useState(null);
  const [map, setMap] = useState(null);

  // Auto-extract plot geometry from SVG
  const { svgContent, svgViewBox, plots, loading } = useSvgPlots(
    SITE_PLAN_SVG_URL,
    PLOTS_DATA
  );

  console.log("svgViewBox", svgViewBox);

  const activeViewBox = svgViewBox || SITE_PLAN_VIEWBOX;
  const selectedPlot = plots.find((p) => p.id === selectedPlotId) || null;
  const popupPosition = selectedPlot
    ? getPopupPosition(selectedPlot, activeViewBox, SITE_BOUNDS)
    : null;

  if (!isLoaded || loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-600 animate-pulse">Loading Map...</p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "100%" }}
      center={DEFAULT_CENTER}
      zoom={18}
      options={MAP_OPTIONS}
      onClick={() => setSelectedPlotId(null)}
      onLoad={setMap}
    >
      <SitePlanOverlay
        map={map}
        bounds={SITE_BOUNDS}
        plots={plots}
        selectedPlotId={selectedPlotId}
        onPlotClick={(plot) => setSelectedPlotId(plot?.id ?? null)}
        viewBox={SITE_PLAN_VIEWBOX}
        svgContent={svgContent}
        svgViewBox={svgViewBox}
      />

      {selectedPlot && popupPosition && (
        <InfoWindow
          position={popupPosition}
          onCloseClick={() => setSelectedPlotId(null)}
          options={{
            pixelOffset: new window.google.maps.Size(0, 5),
            maxWidth: 360,
          }}
        >
          <PlotInfoCard plot={selectedPlot} />
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
