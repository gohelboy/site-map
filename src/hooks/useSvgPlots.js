import { useEffect, useState } from "react";

/**
 * Hook to load SVG and auto-extract plot bounding boxes.
 * Merges SVG geometry with business data from config.
 */
export function useSvgPlots(svgUrl, plotsConfig) {
  const [svgContent, setSvgContent] = useState(null);
  const [svgViewBox, setSvgViewBox] = useState(null);
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!svgUrl) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(svgUrl)
      .then((res) => res.text())
      .then((text) => {
        if (cancelled) return;

        const doc = new DOMParser().parseFromString(text, "image/svg+xml");
        const svg = doc.querySelector("svg");

        if (!svg) {
          setLoading(false);
          return;
        }

        // Get viewBox
        const viewBox = svg.getAttribute("viewBox") || null;
        setSvgViewBox(viewBox);
        setSvgContent(svg.innerHTML);

        // Extract bounding boxes from all plot elements
        const plotElements = svg.querySelectorAll("[id^='plot-']");
        const extractedPlots = [];

        plotElements.forEach((el) => {
          const svgId = el.id;
          const bbox = getBoundingBox(el);

          if (bbox) {
            // Find matching config data
            const configData = plotsConfig.find((p) => p.svgId === svgId) || {};

            extractedPlots.push({
              id: configData.id || parseInt(svgId.replace("plot-", ""), 10),
              svgId,
              svgRect: bbox,
              title: configData.title || svgId,
              status: configData.status || "AVAILABLE",
              price: configData.price || "Contact for price",
              size: configData.size || "N/A",
              description: configData.description || "",
            });
          }
        });

        // Sort by ID
        extractedPlots.sort((a, b) => a.id - b.id);
        setPlots(extractedPlots);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load SVG:", err);
        if (!cancelled) {
          setSvgContent(null);
          setSvgViewBox(null);
          setPlots([]);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [svgUrl, plotsConfig]);

  return { svgContent, svgViewBox, plots, loading };
}

/**
 * Extract bounding box from SVG element.
 * Works for rect, path, polygon, circle, ellipse, etc.
 */
function getBoundingBox(el) {
  const tag = el.tagName.toLowerCase();

  // For <rect>, get attributes directly
  if (tag === "rect") {
    return {
      x: parseFloat(el.getAttribute("x")) || 0,
      y: parseFloat(el.getAttribute("y")) || 0,
      width: parseFloat(el.getAttribute("width")) || 0,
      height: parseFloat(el.getAttribute("height")) || 0,
    };
  }

  // For <circle>
  if (tag === "circle") {
    const cx = parseFloat(el.getAttribute("cx")) || 0;
    const cy = parseFloat(el.getAttribute("cy")) || 0;
    const r = parseFloat(el.getAttribute("r")) || 0;
    return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
  }

  // For <ellipse>
  if (tag === "ellipse") {
    const cx = parseFloat(el.getAttribute("cx")) || 0;
    const cy = parseFloat(el.getAttribute("cy")) || 0;
    const rx = parseFloat(el.getAttribute("rx")) || 0;
    const ry = parseFloat(el.getAttribute("ry")) || 0;
    return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
  }

  // For <path>, <polygon>, <polyline> - parse coordinates
  if (tag === "path") {
    return getPathBoundingBox(el.getAttribute("d") || "");
  }

  if (tag === "polygon" || tag === "polyline") {
    return getPointsBoundingBox(el.getAttribute("points") || "");
  }

  // For groups, try to get inner elements
  if (tag === "g") {
    const children = el.querySelectorAll(
      "rect, path, polygon, circle, ellipse"
    );
    if (children.length > 0) {
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;

      children.forEach((child) => {
        const childBox = getBoundingBox(child);
        if (childBox) {
          minX = Math.min(minX, childBox.x);
          minY = Math.min(minY, childBox.y);
          maxX = Math.max(maxX, childBox.x + childBox.width);
          maxY = Math.max(maxY, childBox.y + childBox.height);
        }
      });

      if (minX !== Infinity) {
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
      }
    }
  }

  return null;
}

/**
 * Parse SVG path 'd' attribute and calculate bounding box.
 */
function getPathBoundingBox(d) {
  if (!d) return null;

  const coords = [];

  // Extract all numbers from path data
  const numbers = d.match(/-?\d+\.?\d*/g);
  if (!numbers || numbers.length < 2) return null;

  // Parse as pairs of x,y coordinates
  let currentX = 0;
  let currentY = 0;
  let i = 0;

  // Simple parsing - extract all coordinate pairs
  const commands = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d+\.?\d*/g) || [];

  let cmd = "M";
  const numQueue = [];

  for (const token of commands) {
    if (/^[MmLlHhVvCcSsQqTtAaZz]$/.test(token)) {
      cmd = token;
      continue;
    }

    const num = parseFloat(token);
    if (isNaN(num)) continue;
    numQueue.push(num);

    const upperCmd = cmd.toUpperCase();
    const isRelative = cmd !== upperCmd;

    // Process based on command
    if (upperCmd === "M" || upperCmd === "L" || upperCmd === "T") {
      if (numQueue.length >= 2) {
        const x = numQueue.shift();
        const y = numQueue.shift();
        currentX = isRelative ? currentX + x : x;
        currentY = isRelative ? currentY + y : y;
        coords.push({ x: currentX, y: currentY });
        if (upperCmd === "M") cmd = isRelative ? "l" : "L";
      }
    } else if (upperCmd === "H") {
      if (numQueue.length >= 1) {
        const x = numQueue.shift();
        currentX = isRelative ? currentX + x : x;
        coords.push({ x: currentX, y: currentY });
      }
    } else if (upperCmd === "V") {
      if (numQueue.length >= 1) {
        const y = numQueue.shift();
        currentY = isRelative ? currentY + y : y;
        coords.push({ x: currentX, y: currentY });
      }
    } else if (upperCmd === "C") {
      if (numQueue.length >= 6) {
        numQueue.shift();
        numQueue.shift(); // cp1
        numQueue.shift();
        numQueue.shift(); // cp2
        const x = numQueue.shift();
        const y = numQueue.shift();
        currentX = isRelative ? currentX + x : x;
        currentY = isRelative ? currentY + y : y;
        coords.push({ x: currentX, y: currentY });
      }
    } else if (upperCmd === "S" || upperCmd === "Q") {
      if (numQueue.length >= 4) {
        numQueue.shift();
        numQueue.shift(); // cp
        const x = numQueue.shift();
        const y = numQueue.shift();
        currentX = isRelative ? currentX + x : x;
        currentY = isRelative ? currentY + y : y;
        coords.push({ x: currentX, y: currentY });
      }
    } else if (upperCmd === "A") {
      if (numQueue.length >= 7) {
        numQueue.shift(); // rx
        numQueue.shift(); // ry
        numQueue.shift(); // rotation
        numQueue.shift(); // large-arc
        numQueue.shift(); // sweep
        const x = numQueue.shift();
        const y = numQueue.shift();
        currentX = isRelative ? currentX + x : x;
        currentY = isRelative ? currentY + y : y;
        coords.push({ x: currentX, y: currentY });
      }
    }
  }

  if (coords.length === 0) return null;

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  for (const { x, y } of coords) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Parse polygon/polyline points and calculate bounding box.
 */
function getPointsBoundingBox(points) {
  if (!points) return null;

  const numbers = points
    .trim()
    .split(/[\s,]+/)
    .map(parseFloat);
  if (numbers.length < 4) return null;

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  for (let i = 0; i < numbers.length - 1; i += 2) {
    const x = numbers[i];
    const y = numbers[i + 1];
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}
