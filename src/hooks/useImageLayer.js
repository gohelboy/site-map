import { useEffect, useRef } from "react";
import ImageLayer from "ol/layer/Image";
import ImageStatic from "ol/source/ImageStatic";
import { fromLonLat } from "ol/proj";
import { fitMapToExtent } from "../utils/mapUtils";

/**
 * Custom hook to display an image on the OpenLayers map
 *
 * @param {object} mapInstanceRef - Reference to the map (from useMap hook)
 * @param {object} imageData - Image data with:
 *   - url: Image URL (can be base64 data URL)
 *   - geoBounds: { sw: {lng, lat}, ne: {lng, lat} } - corners of the image
 *   - bounds: { width, height } - image dimensions in pixels
 *
 * @returns {object} Reference to the image layer
 */
export function useImageLayer(mapInstanceRef, imageData) {
  // Store reference to the image layer so we can remove it later
  const imageLayerRef = useRef(null);

  useEffect(() => {
    // Wait for map to be ready
    if (!mapInstanceRef.current) return;

    // If no image data, remove any existing image layer
    if (!imageData) {
      if (imageLayerRef.current) {
        mapInstanceRef.current.removeLayer(imageLayerRef.current);
        imageLayerRef.current = null;
      }
      return;
    }

    // Get image data
    const { url, geoBounds, bounds } = imageData;
    const { sw, ne } = geoBounds; // sw = southwest, ne = northeast

    // Step 1: Load the image to get its actual width and height
    const img = new Image();

    // When image loads, we can get its dimensions
    img.onload = () => {
      if (!mapInstanceRef.current) return;

      // Get image dimensions (use actual image size or fallback to provided bounds)
      const imageWidth = img.width || bounds?.width || 1000;
      const imageHeight = img.height || bounds?.height || 1000;

      // Calculate aspect ratio (width / height)
      const imageAspectRatio = imageWidth / imageHeight;

      // Get geographic bounds
      const geoWidth = ne.lng - sw.lng; // Longitude difference
      const geoHeight = ne.lat - sw.lat; // Latitude difference
      const geoAspectRatio = geoWidth / geoHeight;

      // Step 2: Convert geographic coordinates to map coordinates (EPSG:3857)
      // This is needed because OpenLayers uses a different coordinate system
      let swMercator, neMercator;

      // If aspect ratios don't match, adjust the extent to preserve image shape
      if (Math.abs(geoAspectRatio - imageAspectRatio) > 0.01) {
        const centerLng = (sw.lng + ne.lng) / 2;
        const centerLat = (sw.lat + ne.lat) / 2;

        if (geoAspectRatio > imageAspectRatio) {
          // Geographic area is wider than image - adjust height
          const adjustedHeight = geoWidth / imageAspectRatio;
          const halfHeight = adjustedHeight / 2;
          swMercator = fromLonLat([sw.lng, centerLat - halfHeight]);
          neMercator = fromLonLat([ne.lng, centerLat + halfHeight]);
        } else {
          // Geographic area is taller than image - adjust width
          const adjustedWidth = geoHeight * imageAspectRatio;
          const halfWidth = adjustedWidth / 2;
          swMercator = fromLonLat([centerLng - halfWidth, sw.lat]);
          neMercator = fromLonLat([centerLng + halfWidth, ne.lat]);
        }
      } else {
        // Aspect ratios match - use coordinates directly
        swMercator = fromLonLat([sw.lng, sw.lat]);
        neMercator = fromLonLat([ne.lng, ne.lat]);
      }

      // Create extent array: [minX, minY, maxX, maxY]
      // This defines the area on the map where the image will be placed
      const imageExtent = [
        Math.min(swMercator[0], neMercator[0]), // minX (left)
        Math.min(swMercator[1], neMercator[1]), // minY (bottom)
        Math.max(swMercator[0], neMercator[0]), // maxX (right)
        Math.max(swMercator[1], neMercator[1]), // maxY (top)
      ];

      // Step 3: Remove old image layer if it exists
      if (imageLayerRef.current) {
        mapInstanceRef.current.removeLayer(imageLayerRef.current);
        imageLayerRef.current = null;
      }

      // Step 4: Create the image source
      // This tells OpenLayers where to get the image and where to place it
      const imageSource = new ImageStatic({
        url: url, // Image URL (can be base64)
        imageExtent: imageExtent, // Where on the map to place it
        projection: "EPSG:3857", // Map projection (Web Mercator)
      });

      // Step 5: Create the image layer with the source
      const imageLayer = new ImageLayer({
        source: imageSource,
        visible: true, // Make it visible
        opacity: 1, // Fully opaque (not transparent)
        zIndex: 1000, // Put it on top of other layers
        properties: { name: "image" }, // Give it a name for reference
      });

      // Step 6: Add the layer to the map
      mapInstanceRef.current.addLayer(imageLayer);
      imageLayerRef.current = imageLayer;

      // Step 7: Update the map display
      mapInstanceRef.current.renderSync();
      mapInstanceRef.current.updateSize();

      // Step 8: Zoom the map to show the image
      // Wait a bit for everything to be ready
      setTimeout(() => {
        if (mapInstanceRef.current) {
          fitMapToExtent(mapInstanceRef.current, imageExtent);

          // Final update after zooming
          setTimeout(() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.updateSize();
              mapInstanceRef.current.renderSync();
            }
          }, 100);
        }
      }, 200);
    };

    // Handle errors when loading the image
    img.onerror = () => {
      if (process.env.NODE_ENV === "development") {
        console.error("Failed to load image");
      }
    };

    // Step 0: Start loading the image
    // Set crossOrigin for base64 images (prevents CORS issues)
    if (url.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.src = url;

    // Cleanup: Remove layer when component unmounts or imageData changes
    return () => {
      if (imageLayerRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(imageLayerRef.current);
        imageLayerRef.current = null;
      }
    };
  }, [mapInstanceRef, imageData]);

  return imageLayerRef;
}
