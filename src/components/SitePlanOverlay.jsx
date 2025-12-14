import { memo, useEffect, useMemo, useRef } from "react";
import { STATUS_COLORS } from "../constants/mapConstants";

/**
 * Performant SVG overlay for Google Maps
 * Uses direct DOM manipulation for optimal performance
 */
export const SitePlanOverlay = memo(function SitePlanOverlay({
  map,
  bounds,
  plots,
  selectedPlotId,
  onPlotClick,
  viewBox,
  svgContent,
  svgViewBox,
}) {
  const overlayRef = useRef(null);
  const containerRef = useRef(null);
  const contentBuilt = useRef(false);
  const propsRef = useRef({ plots, selectedPlotId, onPlotClick });

  // Memoized LatLngBounds
  const boundsObj = useMemo(() => {
    if (!window.google?.maps) return null;
    const sw = new window.google.maps.LatLng(bounds.south, bounds.west);
    const ne = new window.google.maps.LatLng(bounds.north, bounds.east);
    return new window.google.maps.LatLngBounds(sw, ne);
  }, [bounds.south, bounds.west, bounds.north, bounds.east]);

  // Update styles without rebuilding - performance optimization
  useEffect(() => {
    propsRef.current = { plots, selectedPlotId, onPlotClick };
    if (containerRef.current) {
      updatePlotStyles(containerRef.current, plots, selectedPlotId);
    }
  }, [plots, selectedPlotId, onPlotClick]);

  // Build SVG content when it changes
  useEffect(() => {
    if (!containerRef.current || !svgContent) return;
    const activeViewBox = svgViewBox || viewBox;
    buildSvgContent(
      containerRef.current,
      svgContent,
      activeViewBox,
      plots,
      selectedPlotId,
      onPlotClick
    );
    contentBuilt.current = true;
  }, [svgContent, svgViewBox, viewBox]);

  // Create overlay once
  useEffect(() => {
    if (!map || !boundsObj) return;

    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      contentBuilt.current = false;
    }

    class SvgOverlay extends window.google.maps.OverlayView {
      onAdd() {
        const div = document.createElement("div");
        div.style.position = "absolute";
        div.style.pointerEvents = "none";
        containerRef.current = div;
        this.getPanes().overlayMouseTarget.appendChild(div);

        if (svgContent && !contentBuilt.current) {
          const activeViewBox = svgViewBox || viewBox;
          const { plots, selectedPlotId, onPlotClick } = propsRef.current;
          buildSvgContent(
            div,
            svgContent,
            activeViewBox,
            plots,
            selectedPlotId,
            onPlotClick
          );
          contentBuilt.current = true;
        }
      }

      draw() {
        const projection = this.getProjection();
        if (!projection || !containerRef.current) return;

        const sw = projection.fromLatLngToDivPixel(boundsObj.getSouthWest());
        const ne = projection.fromLatLngToDivPixel(boundsObj.getNorthEast());

        const div = containerRef.current;
        div.style.left = `${sw.x}px`;
        div.style.top = `${ne.y}px`;
        div.style.width = `${ne.x - sw.x}px`;
        div.style.height = `${sw.y - ne.y}px`;
      }

      onRemove() {
        if (containerRef.current) {
          containerRef.current.remove();
          containerRef.current = null;
          contentBuilt.current = false;
        }
      }
    }

    overlayRef.current = new SvgOverlay();
    overlayRef.current.setMap(map);

    return () => {
      if (overlayRef.current) {
        overlayRef.current.setMap(null);
        overlayRef.current = null;
        contentBuilt.current = false;
      }
    };
  }, [map, boundsObj]);

  return null;
});

/**
 * Build SVG content with optimized styles
 */
function buildSvgContent(
  container,
  svgContent,
  activeViewBox,
  plots,
  selectedPlotId,
  onPlotClick
) {
  const baseStyles = `
    #background, [id="background"] {
      fill: rgba(200, 200, 200, 0.9) !important;
      stroke: #666 !important;
      stroke-width: 1px;
      vector-effect: non-scaling-stroke;
    }
    svg > g > path:not([id^="plot-"]):not(#background),
    svg > g > rect:not([id^="plot-"]) {
      fill: rgba(220, 220, 220, 0.95);
      stroke: #888;
      stroke-width: 1px;
      vector-effect: non-scaling-stroke;
    }
    [id^="plot-"] {
      vector-effect: non-scaling-stroke;
      pointer-events: auto;
      cursor: pointer;
      transition: fill 0.15s ease, stroke-width 0.15s ease;
    }
    [id^="plot-"]:hover {
      filter: brightness(1.1);
    }
  `;

  container.innerHTML = `
    <svg 
      viewBox="${activeViewBox}" 
      width="100%" 
      height="100%" 
      preserveAspectRatio="none"
      style="display: block; pointer-events: none;"
    >
      <style id="plot-styles">${baseStyles}</style>
      <g style="pointer-events: auto;">${svgContent}</g>
    </svg>
  `;

  updatePlotStyles(container, plots, selectedPlotId);

  // Add optimized click handlers using event delegation
  const svg = container.querySelector("svg");
  if (svg) {
    svg.addEventListener("click", (e) => {
      const plotEl = e.target.closest("[id^='plot-']");
      if (plotEl) {
        e.stopPropagation();
        const plot = plots.find((p) => p.svgId === plotEl.id);
        if (plot && onPlotClick) onPlotClick(plot);
      }
    });
  }
}

/**
 * Update plot styles efficiently
 */
function updatePlotStyles(container, plots, selectedPlotId) {
  plots.forEach((p) => {
    const el = container.querySelector(`#${CSS.escape(p.svgId)}`);
    if (!el) return;

    const isSelected = selectedPlotId === p.id;
    const colors = STATUS_COLORS[p.status] || STATUS_COLORS.AVAILABLE;

    el.style.stroke = colors.stroke;
    el.style.fill = isSelected ? colors.fill : colors.fillTransparent;
    el.style.strokeWidth = isSelected ? "3px" : "2px";
  });
}
