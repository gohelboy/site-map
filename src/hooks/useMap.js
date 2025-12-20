import { useEffect, useRef } from "react";
import Map from "ol/Map";
import View from "ol/View";
import { defaults as defaultControls } from "ol/control";
import { fromLonLat } from "ol/proj";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import XYZ from "ol/source/XYZ";
import { DEFAULT_CENTER, DEFAULT_ZOOM } from "../constants/mapConstants";
import { MAP_LAYERS, MAP_VIEW, MAP_CONTROLS } from "../config/mapConfig";
import { createPlotStyle } from "../utils/plotStyle";

/**
 * Custom hook for managing OpenLayers map instance
 * @returns {object} Map instance and refs
 */
export function useMap(mapRef) {
  const mapInstanceRef = useRef(null);
  const vectorSourceRef = useRef(null);
  const vectorLayerRef = useRef(null);
  const satelliteLayerRef = useRef(null);
  const streetLayerRef = useRef(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create vector source for plots
    const vectorSource = new VectorSource();
    vectorSourceRef.current = vectorSource;

    // Create vector layer with style
    // Set high zIndex so plots render on top of image layer
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: createPlotStyle,
      zIndex: 2000, // Higher than image layer (1000) so plots appear on top
      properties: { name: "plots" },
    });
    vectorLayerRef.current = vectorLayer;

    // Create satellite tile layer
    const satelliteLayer = new TileLayer({
      source: new XYZ({
        url: MAP_LAYERS.SATELLITE.url,
        maxZoom: MAP_LAYERS.SATELLITE.maxZoom,
      }),
      visible: true,
      properties: { name: MAP_LAYERS.SATELLITE.name },
    });
    satelliteLayerRef.current = satelliteLayer;

    // Create street tile layer
    const streetLayer = new TileLayer({
      source: new XYZ({
        url: MAP_LAYERS.STREET.url,
        maxZoom: MAP_LAYERS.STREET.maxZoom,
      }),
      visible: false,
      properties: { name: MAP_LAYERS.STREET.name },
    });
    streetLayerRef.current = streetLayer;

    // Create map
    const map = new Map({
      target: mapRef.current,
      layers: [satelliteLayer, streetLayer, vectorLayer],
      view: new View({
        center: fromLonLat(DEFAULT_CENTER),
        zoom: DEFAULT_ZOOM,
        maxZoom: MAP_VIEW.maxZoom,
        minZoom: MAP_VIEW.minZoom,
      }),
      controls: defaultControls(MAP_CONTROLS),
    });

    mapInstanceRef.current = map;

    return () => {
      map.setTarget(null);
      mapInstanceRef.current = null;
    };
  }, [mapRef]);

  return {
    mapInstance: mapInstanceRef.current,
    mapInstanceRef,
    vectorSourceRef,
    vectorLayerRef,
    satelliteLayerRef,
    streetLayerRef,
  };
}
