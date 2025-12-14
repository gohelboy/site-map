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
import { PlotInfoCard } from "./PlotInfoCard";
import { SitePlanOverlay } from "./SitePlanOverlay";

// Convert SVG rect position to lat/lng for popup placement
function getPopupPosition(plot) {
  if (!plot?.svgRect) return null;

  const vbParts = SITE_PLAN_VIEWBOX.split(" ").map(Number);
  const vbWidth = vbParts[2] || 1000;
  const vbHeight = vbParts[3] || 1000;

  const { x, y, width } = plot.svgRect;
  const centerX = x + width / 2;
  const topY = y;

  const lngRange = SITE_BOUNDS.east - SITE_BOUNDS.west;
  const latRange = SITE_BOUNDS.north - SITE_BOUNDS.south;

  return {
    lat: SITE_BOUNDS.north - (topY / vbHeight) * latRange,
    lng: SITE_BOUNDS.west + (centerX / vbWidth) * lngRange,
  };
}

export function Map() {
  const { isLoaded } = useMap();
  const [selectedPlotId, setSelectedPlotId] = useState(null);
  const [map, setMap] = useState(null);

  const selectedPlot = PLOTS_DATA.find((p) => p.id === selectedPlotId) || null;
  const popupPosition = selectedPlot ? getPopupPosition(selectedPlot) : null;

  if (!isLoaded) {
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
        plots={PLOTS_DATA}
        selectedPlotId={selectedPlotId}
        onPlotClick={(plot) => setSelectedPlotId(plot?.id ?? null)}
        viewBox={SITE_PLAN_VIEWBOX}
        svgUrl={SITE_PLAN_SVG_URL}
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
