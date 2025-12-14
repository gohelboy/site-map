/**
 * SVG Parsing Utilities
 * Extract plot information from SVG files
 */

/**
 * Parse SVG content and extract plot elements
 * @param {string} svgText - Raw SVG text content
 * @returns {Object} - { viewBox, content, plots }
 */
export function parseSvg(svgText) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const svg = doc.querySelector("svg");

  if (!svg) {
    return { viewBox: null, content: null, plots: [] };
  }

  const viewBox = svg.getAttribute("viewBox") || null;
  const content = svg.innerHTML;

  // Extract plot elements
  const plotElements = svg.querySelectorAll("[id^='plot-']");
  const plots = [];

  plotElements.forEach((el) => {
    const svgId = el.id;
    const bbox = getBoundingBox(el);

    if (bbox) {
      plots.push({
        id: parseInt(svgId.replace("plot-", ""), 10) || plots.length + 1,
        svgId,
        svgRect: bbox,
        title: svgId,
        status: "AVAILABLE",
        price: "Contact for price",
        size: "N/A",
        description: "",
      });
    }
  });

  // Sort by ID
  plots.sort((a, b) => a.id - b.id);

  return { viewBox, content, plots };
}

/**
 * Extract bounding box from SVG element
 * @param {SVGElement} el - SVG element
 * @returns {Object|null} - {x, y, width, height}
 */
function getBoundingBox(el) {
  const tag = el.tagName.toLowerCase();

  switch (tag) {
    case "rect":
      return {
        x: parseFloat(el.getAttribute("x")) || 0,
        y: parseFloat(el.getAttribute("y")) || 0,
        width: parseFloat(el.getAttribute("width")) || 0,
        height: parseFloat(el.getAttribute("height")) || 0,
      };

    case "circle": {
      const cx = parseFloat(el.getAttribute("cx")) || 0;
      const cy = parseFloat(el.getAttribute("cy")) || 0;
      const r = parseFloat(el.getAttribute("r")) || 0;
      return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
    }

    case "ellipse": {
      const cx = parseFloat(el.getAttribute("cx")) || 0;
      const cy = parseFloat(el.getAttribute("cy")) || 0;
      const rx = parseFloat(el.getAttribute("rx")) || 0;
      const ry = parseFloat(el.getAttribute("ry")) || 0;
      return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
    }

    case "path":
      return parsePathBoundingBox(el.getAttribute("d") || "");

    case "polygon":
    case "polyline":
      return parsePointsBoundingBox(el.getAttribute("points") || "");

    case "g": {
      const children = el.querySelectorAll(
        "rect, path, polygon, circle, ellipse"
      );
      return getGroupBoundingBox(children);
    }

    default:
      return null;
  }
}

/**
 * Calculate bounding box from path 'd' attribute
 */
function parsePathBoundingBox(d) {
  if (!d) return null;

  const coords = [];
  const commands = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d+\.?\d*/g) || [];

  let currentX = 0;
  let currentY = 0;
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

    switch (upperCmd) {
      case "M":
      case "L":
      case "T":
        if (numQueue.length >= 2) {
          const x = numQueue.shift();
          const y = numQueue.shift();
          currentX = isRelative ? currentX + x : x;
          currentY = isRelative ? currentY + y : y;
          coords.push({ x: currentX, y: currentY });
          if (upperCmd === "M") cmd = isRelative ? "l" : "L";
        }
        break;

      case "H":
        if (numQueue.length >= 1) {
          const x = numQueue.shift();
          currentX = isRelative ? currentX + x : x;
          coords.push({ x: currentX, y: currentY });
        }
        break;

      case "V":
        if (numQueue.length >= 1) {
          const y = numQueue.shift();
          currentY = isRelative ? currentY + y : y;
          coords.push({ x: currentX, y: currentY });
        }
        break;

      case "C":
        if (numQueue.length >= 6) {
          numQueue.splice(0, 4); // Remove control points
          const x = numQueue.shift();
          const y = numQueue.shift();
          currentX = isRelative ? currentX + x : x;
          currentY = isRelative ? currentY + y : y;
          coords.push({ x: currentX, y: currentY });
        }
        break;

      case "S":
      case "Q":
        if (numQueue.length >= 4) {
          numQueue.splice(0, 2); // Remove control point
          const x = numQueue.shift();
          const y = numQueue.shift();
          currentX = isRelative ? currentX + x : x;
          currentY = isRelative ? currentY + y : y;
          coords.push({ x: currentX, y: currentY });
        }
        break;

      case "A":
        if (numQueue.length >= 7) {
          numQueue.splice(0, 5); // Remove arc params
          const x = numQueue.shift();
          const y = numQueue.shift();
          currentX = isRelative ? currentX + x : x;
          currentY = isRelative ? currentY + y : y;
          coords.push({ x: currentX, y: currentY });
        }
        break;
    }
  }

  return calculateBoundingBox(coords);
}

/**
 * Calculate bounding box from polygon/polyline points
 */
function parsePointsBoundingBox(points) {
  if (!points) return null;

  const numbers = points
    .trim()
    .split(/[\s,]+/)
    .map(parseFloat);
  if (numbers.length < 4) return null;

  const coords = [];
  for (let i = 0; i < numbers.length - 1; i += 2) {
    coords.push({ x: numbers[i], y: numbers[i + 1] });
  }

  return calculateBoundingBox(coords);
}

/**
 * Calculate bounding box from group children
 */
function getGroupBoundingBox(children) {
  if (!children.length) return null;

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

  if (minX === Infinity) return null;

  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/**
 * Calculate bounding box from coordinate array
 */
function calculateBoundingBox(coords) {
  if (!coords.length) return null;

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

  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}
