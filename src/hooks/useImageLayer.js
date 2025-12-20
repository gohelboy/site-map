import { useEffect, useRef } from "react";
import ImageLayer from "ol/layer/Image";
import ImageStatic from "ol/source/ImageStatic";
import { fromLonLat } from "ol/proj";
import { fitMapToExtent } from "../utils/mapUtils";

/**
 * Custom hook for managing image overlay layer
 * @param {object} mapInstanceRef - Reference to map instance
 * @param {object} imageData - Image data { url, geoBounds, bounds }
 * @returns {object} Image layer ref
 */
export function useImageLayer(mapInstanceRef, imageData) {
  const imageLayerRef = useRef(null);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Create image layer if it doesn't exist
    if (!imageLayerRef.current) {
      const imageLayer = new ImageLayer({
        visible: false,
        properties: { name: "image" },
      });
      imageLayerRef.current = imageLayer;
      mapInstanceRef.current.addLayer(imageLayer);
    }

    // If no image data, hide the layer
    if (!imageData) {
      imageLayerRef.current.setVisible(false);
      return;
    }

    const { url, geoBounds, bounds } = imageData;
    const { sw, ne } = geoBounds;

    // Load image to get actual dimensions
    const img = new Image();
    img.onload = () => {
      if (!mapInstanceRef.current || !imageLayerRef.current) return;

      const imageWidth = img.width || bounds?.width || 1000;
      const imageHeight = img.height || bounds?.height || 1000;
      const imageAspectRatio = imageWidth / imageHeight;

      // Calculate geographic bounds
      const geoWidth = ne.lng - sw.lng;
      const geoHeight = ne.lat - sw.lat;
      const geoAspectRatio = geoWidth / geoHeight;

      // Calculate extent preserving image aspect ratio
      let imageExtent;
      const centerLng = (sw.lng + ne.lng) / 2;
      const centerLat = (sw.lat + ne.lat) / 2;

      if (Math.abs(geoAspectRatio - imageAspectRatio) > 0.01) {
        // Aspect ratios don't match - adjust extent to match image
        if (geoAspectRatio > imageAspectRatio) {
          // Geo is wider - adjust height to match image
          const adjustedHeight = geoWidth / imageAspectRatio;
          const halfHeight = adjustedHeight / 2;
          const adjustedSwLat = centerLat - halfHeight;
          const adjustedNeLat = centerLat + halfHeight;

          const adjustedSw = fromLonLat([sw.lng, adjustedSwLat]);
          const adjustedNe = fromLonLat([ne.lng, adjustedNeLat]);
          imageExtent = [
            adjustedSw[0],
            adjustedSw[1],
            adjustedNe[0],
            adjustedNe[1],
          ];
        } else {
          // Geo is taller - adjust width to match image
          const adjustedWidth = geoHeight * imageAspectRatio;
          const halfWidth = adjustedWidth / 2;
          const adjustedSwLng = centerLng - halfWidth;
          const adjustedNeLng = centerLng + halfWidth;

          const adjustedSw = fromLonLat([adjustedSwLng, sw.lat]);
          const adjustedNe = fromLonLat([adjustedNeLng, ne.lat]);
          imageExtent = [
            adjustedSw[0],
            adjustedSw[1],
            adjustedNe[0],
            adjustedNe[1],
          ];
        }
      } else {
        // Aspect ratios match - use geo bounds directly
        const swMercator = fromLonLat([sw.lng, sw.lat]);
        const neMercator = fromLonLat([ne.lng, ne.lat]);
        imageExtent = [
          swMercator[0],
          swMercator[1],
          neMercator[0],
          neMercator[1],
        ];
      }

      // Create image static source
      const imageSource = new ImageStatic({
        url: url,
        imageExtent: imageExtent,
        projection: "EPSG:3857",
      });

      // Handle image load events
      imageSource.on("imageloadend", () => {
        console.log("Image loaded successfully");
        if (mapInstanceRef.current) {
          mapInstanceRef.current.updateSize();
        }
      });

      imageSource.on("imageloaderror", (error) => {
        console.error("Image load error:", error);
        if (imageLayerRef.current) {
          imageLayerRef.current.setVisible(false);
        }
      });

      imageLayerRef.current.setSource(imageSource);
      imageLayerRef.current.setVisible(true);

      // Hide tile layers when image is shown
      const layers = mapInstanceRef.current.getLayers().getArray();
      layers.forEach((layer) => {
        const name = layer.get("name");
        if (name === "satellite" || name === "street") {
          layer.setVisible(false);
        }
      });

      // Fit map to image extent
      const extentWidth = imageExtent[2] - imageExtent[0];
      const extentHeight = imageExtent[3] - imageExtent[1];

      if (
        extentWidth > 0 &&
        extentHeight > 0 &&
        isFinite(extentWidth) &&
        isFinite(extentHeight)
      ) {
        fitMapToExtent(mapInstanceRef.current, imageExtent);
      }
    };

    img.onerror = (error) => {
      console.error("Failed to load image:", error);
      if (imageLayerRef.current) {
        imageLayerRef.current.setVisible(false);
      }
    };

    img.src = url;
  }, [mapInstanceRef, imageData]);

  return imageLayerRef;
}
