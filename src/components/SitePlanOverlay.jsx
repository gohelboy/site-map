import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

/**
 * Renders a site plan SVG as a geo-bounded overlay on Google Maps.
 * Each plot element (with id="plot-X") becomes clickable.
 */
export function SitePlanOverlay({
  map,
  bounds,
  plots,
  selectedPlotId,
  onPlotClick,
  viewBox,
  svgUrl,
}) {
  const overlayRef = useRef(null);
  const containerRef = useRef(null);
  const reactRootRef = useRef(null);
  const [svgContent, setSvgContent] = useState(null);
  const [svgViewBox, setSvgViewBox] = useState(null);

  // Create LatLngBounds object
  const boundsObj = useMemo(() => {
    if (!window.google?.maps) return null;
    const sw = new window.google.maps.LatLng(bounds.south, bounds.west);
    const ne = new window.google.maps.LatLng(bounds.north, bounds.east);
    return new window.google.maps.LatLngBounds(sw, ne);
  }, [bounds.south, bounds.west, bounds.north, bounds.east]);

  // Load SVG file
  useEffect(() => {
    if (!svgUrl) return;

    let cancelled = false;

    fetch(svgUrl)
      .then((res) => res.text())
      .then((text) => {
        if (cancelled) return;
        const doc = new DOMParser().parseFromString(text, "image/svg+xml");
        const svg = doc.querySelector("svg");
        if (svg) {
          setSvgViewBox(svg.getAttribute("viewBox") || null);
          setSvgContent(svg.innerHTML);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvgContent(null);
          setSvgViewBox(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [svgUrl]);

  // Create and manage the overlay
  useEffect(() => {
    if (!map || !boundsObj) return;

    class SvgOverlay extends window.google.maps.OverlayView {
      onAdd() {
        const div = document.createElement("div");
        div.style.position = "absolute";
        div.style.pointerEvents = "none";
        containerRef.current = div;

        this.getPanes().overlayMouseTarget.appendChild(div);
        reactRootRef.current = createRoot(div);
        this.draw();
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

        // Generate CSS for plot styling
        const plotStyles = plots
          .map((p) => {
            const isSelected = selectedPlotId === p.id;
            const isAvailable = p.status === "AVAILABLE";
            const stroke = isAvailable ? "#22c55e" : "#ef4444";
            const fill = isSelected
              ? isAvailable
                ? "rgba(34,197,94,0.25)"
                : "rgba(239,68,68,0.25)"
              : "transparent";
            const strokeWidth = isSelected ? 3 : 2;

            return `#${CSS.escape(p.svgId)} { 
              stroke: ${stroke}; 
              fill: ${fill}; 
              stroke-width: ${strokeWidth}px; 
              vector-effect: non-scaling-stroke;
              pointer-events: auto;
              cursor: pointer;
            }`;
          })
          .join("\n");

        const handleClick = (e) => {
          const el = e.target.closest?.("[id^='plot-']");
          if (!el) return;
          const plot = plots.find((p) => p.svgId === el.id);
          if (plot) {
            e.stopPropagation();
            onPlotClick(plot);
          }
        };

        const activeViewBox = svgViewBox || viewBox;

        reactRootRef.current.render(
          <svg
            viewBox={activeViewBox}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            style={{ display: "block", pointerEvents: "none" }}
            onClick={handleClick}
          >
            <style>{plotStyles}</style>
            {svgContent ? (
              <g
                dangerouslySetInnerHTML={{ __html: svgContent }}
                style={{ pointerEvents: "auto" }}
              />
            ) : (
              // Fallback: render rectangles from plot data
              plots.map((p) => (
                <rect
                  key={p.svgId}
                  id={p.svgId}
                  x={p.svgRect?.x ?? 0}
                  y={p.svgRect?.y ?? 0}
                  width={p.svgRect?.width ?? 0}
                  height={p.svgRect?.height ?? 0}
                  rx="8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlotClick(p);
                  }}
                />
              ))
            )}
          </svg>
        );
      }

      onRemove() {
        reactRootRef.current?.unmount();
        containerRef.current?.remove();
        reactRootRef.current = null;
        containerRef.current = null;
      }
    }

    overlayRef.current = new SvgOverlay();
    overlayRef.current.setMap(map);

    return () => {
      overlayRef.current?.setMap(null);
      overlayRef.current = null;
    };
  }, [
    map,
    boundsObj,
    plots,
    selectedPlotId,
    onPlotClick,
    viewBox,
    svgContent,
    svgViewBox,
  ]);

  return null;
}
