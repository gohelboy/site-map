// ===========================================
// Google Maps Configuration
// ===========================================

export const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

export const MAP_OPTIONS = {
  disableDefaultUI: true,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  mapTypeId: "satellite",
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    },
  ],
};

// ===========================================
// SITE 1 Configuration
// ===========================================

const SITE1 = {
  name: "Site 1 - Main Layout",
  center: { lat: 20.903417, lng: 70.365848 },
  svgUrl: "/site1.svg",
  viewBox: "0 0 2167 2012",
  bounds: {
    north: 20.905417,
    south: 20.901417,
    east: 70.368048,
    west: 70.363648,
  },
  plots: [
    // Left Column
    {
      id: 1,
      svgId: "plot-1",
      svgRect: { x: 125, y: 93, width: 472, height: 125 },
      title: "Plot 1",
      status: "AVAILABLE",
      price: "₹50,00,000",
      size: "2,500 sqft",
      description: "Corner plot, premium location.",
    },
    {
      id: 2,
      svgId: "plot-2",
      svgRect: { x: 125, y: 282, width: 472, height: 125 },
      title: "Plot 2",
      status: "SOLD",
      price: "₹48,00,000",
      size: "2,400 sqft",
      description: "North facing plot.",
    },
    {
      id: 3,
      svgId: "plot-3",
      svgRect: { x: 125, y: 471, width: 472, height: 125 },
      title: "Plot 3",
      status: "AVAILABLE",
      price: "₹45,00,000",
      size: "2,300 sqft",
      description: "Near garden area.",
    },
    {
      id: 4,
      svgId: "plot-4",
      svgRect: { x: 125, y: 660, width: 472, height: 125 },
      title: "Plot 4",
      status: "AVAILABLE",
      price: "₹46,00,000",
      size: "2,350 sqft",
      description: "East facing plot.",
    },
    {
      id: 5,
      svgId: "plot-5",
      svgRect: { x: 125, y: 849, width: 472, height: 125 },
      title: "Plot 5",
      status: "SOLD",
      price: "₹47,00,000",
      size: "2,400 sqft",
      description: "Central location.",
    },
    {
      id: 6,
      svgId: "plot-6",
      svgRect: { x: 125, y: 1038, width: 472, height: 125 },
      title: "Plot 6",
      status: "AVAILABLE",
      price: "₹44,00,000",
      size: "2,200 sqft",
      description: "Good connectivity.",
    },
    {
      id: 7,
      svgId: "plot-7",
      svgRect: { x: 125, y: 1227, width: 472, height: 125 },
      title: "Plot 7",
      status: "AVAILABLE",
      price: "₹43,00,000",
      size: "2,150 sqft",
      description: "Near main road.",
    },
    {
      id: 8,
      svgId: "plot-8",
      svgRect: { x: 125, y: 1416, width: 472, height: 125 },
      title: "Plot 8",
      status: "SOLD",
      price: "₹42,00,000",
      size: "2,100 sqft",
      description: "Park facing.",
    },
    {
      id: 9,
      svgId: "plot-9",
      svgRect: { x: 125, y: 1605, width: 472, height: 125 },
      title: "Plot 9",
      status: "AVAILABLE",
      price: "₹41,00,000",
      size: "2,050 sqft",
      description: "Quiet neighborhood.",
    },
    {
      id: 10,
      svgId: "plot-10",
      svgRect: { x: 125, y: 1794, width: 472, height: 125 },
      title: "Plot 10",
      status: "AVAILABLE",
      price: "₹40,00,000",
      size: "2,000 sqft",
      description: "Corner plot, south end.",
    },
    // Middle Left Column
    {
      id: 11,
      svgId: "plot-11",
      svgRect: { x: 783, y: 1447, width: 125, height: 472 },
      title: "Plot 11",
      status: "SOLD",
      price: "₹55,00,000",
      size: "3,000 sqft",
      description: "Large vertical plot.",
    },
    {
      id: 12,
      svgId: "plot-12",
      svgRect: { x: 783, y: 770, width: 125, height: 472 },
      title: "Plot 12",
      status: "AVAILABLE",
      price: "₹54,00,000",
      size: "2,950 sqft",
      description: "Central block.",
    },
    {
      id: 13,
      svgId: "plot-13",
      svgRect: { x: 783, y: 93, width: 125, height: 472 },
      title: "Plot 13",
      status: "AVAILABLE",
      price: "₹53,00,000",
      size: "2,900 sqft",
      description: "Premium vertical plot.",
    },
    // Middle Right Column
    {
      id: 14,
      svgId: "plot-14",
      svgRect: { x: 1175, y: 1447, width: 125, height: 472 },
      title: "Plot 14",
      status: "AVAILABLE",
      price: "₹56,00,000",
      size: "3,050 sqft",
      description: "South block.",
    },
    {
      id: 15,
      svgId: "plot-15",
      svgRect: { x: 1175, y: 770, width: 125, height: 472 },
      title: "Plot 15",
      status: "SOLD",
      price: "₹57,00,000",
      size: "3,100 sqft",
      description: "Central premium plot.",
    },
    {
      id: 16,
      svgId: "plot-16",
      svgRect: { x: 1175, y: 93, width: 125, height: 472 },
      title: "Plot 16",
      status: "AVAILABLE",
      price: "₹58,00,000",
      size: "3,150 sqft",
      description: "North block.",
    },
    // Right Column
    {
      id: 17,
      svgId: "plot-17",
      svgRect: { x: 1569, y: 93, width: 472, height: 125 },
      title: "Plot 17",
      status: "AVAILABLE",
      price: "₹52,00,000",
      size: "2,600 sqft",
      description: "East corner plot.",
    },
    {
      id: 18,
      svgId: "plot-18",
      svgRect: { x: 1569, y: 282, width: 472, height: 125 },
      title: "Plot 18",
      status: "SOLD",
      price: "₹51,00,000",
      size: "2,550 sqft",
      description: "Near clubhouse.",
    },
    {
      id: 19,
      svgId: "plot-19",
      svgRect: { x: 1569, y: 471, width: 472, height: 125 },
      title: "Plot 19",
      status: "AVAILABLE",
      price: "₹50,00,000",
      size: "2,500 sqft",
      description: "Garden facing.",
    },
    {
      id: 20,
      svgId: "plot-20",
      svgRect: { x: 1569, y: 660, width: 472, height: 125 },
      title: "Plot 20",
      status: "AVAILABLE",
      price: "₹49,00,000",
      size: "2,450 sqft",
      description: "Wide frontage.",
    },
    {
      id: 21,
      svgId: "plot-21",
      svgRect: { x: 1569, y: 849, width: 472, height: 125 },
      title: "Plot 21",
      status: "SOLD",
      price: "₹48,00,000",
      size: "2,400 sqft",
      description: "Central east block.",
    },
    {
      id: 22,
      svgId: "plot-22",
      svgRect: { x: 1569, y: 1038, width: 472, height: 125 },
      title: "Plot 22",
      status: "AVAILABLE",
      price: "₹47,00,000",
      size: "2,350 sqft",
      description: "Easy access plot.",
    },
    {
      id: 23,
      svgId: "plot-23",
      svgRect: { x: 1569, y: 1227, width: 472, height: 125 },
      title: "Plot 23",
      status: "AVAILABLE",
      price: "₹46,00,000",
      size: "2,300 sqft",
      description: "Near temple.",
    },
    {
      id: 24,
      svgId: "plot-24",
      svgRect: { x: 1569, y: 1416, width: 472, height: 125 },
      title: "Plot 24",
      status: "SOLD",
      price: "₹45,00,000",
      size: "2,250 sqft",
      description: "School nearby.",
    },
    {
      id: 25,
      svgId: "plot-25",
      svgRect: { x: 1569, y: 1605, width: 472, height: 125 },
      title: "Plot 25",
      status: "AVAILABLE",
      price: "₹44,00,000",
      size: "2,200 sqft",
      description: "Quiet location.",
    },
    {
      id: 26,
      svgId: "plot-26",
      svgRect: { x: 1569, y: 1794, width: 472, height: 125 },
      title: "Plot 26",
      status: "AVAILABLE",
      price: "₹43,00,000",
      size: "2,150 sqft",
      description: "South-east corner.",
    },
  ],
};

// ===========================================
// SITE 2 Configuration
// ===========================================

const SITE2 = {
  name: "Site 2 - Compact Layout",
  center: { lat: 20.91, lng: 70.37 },
  svgUrl: "/site2.svg",
  viewBox: "0 0 404 326",
  bounds: {
    north: 20.9108,
    south: 20.9092,
    east: 70.371,
    west: 70.369,
  },
  plots: [
    // Top Row
    {
      id: 1,
      svgId: "plot-1",
      svgRect: { x: 18, y: 25, width: 70, height: 70 },
      title: "Plot 01",
      status: "AVAILABLE",
      price: "₹25,00,000",
      size: "1,200 sqft",
      description: "Corner plot A1.",
    },
    {
      id: 2,
      svgId: "plot-2",
      svgRect: { x: 117, y: 25, width: 70, height: 70 },
      title: "Plot 02",
      status: "SOLD",
      price: "₹24,00,000",
      size: "1,200 sqft",
      description: "Plot A2.",
    },
    {
      id: 3,
      svgId: "plot-3",
      svgRect: { x: 216, y: 25, width: 70, height: 70 },
      title: "Plot 03",
      status: "AVAILABLE",
      price: "₹24,00,000",
      size: "1,200 sqft",
      description: "Plot A3.",
    },
    {
      id: 4,
      svgId: "plot-4",
      svgRect: { x: 315, y: 25, width: 70, height: 70 },
      title: "Plot 04",
      status: "AVAILABLE",
      price: "₹25,00,000",
      size: "1,200 sqft",
      description: "Corner plot A4.",
    },
    // Bottom Row
    {
      id: 5,
      svgId: "plot-5",
      svgRect: { x: 18, y: 231, width: 70, height: 70 },
      title: "Plot 05",
      status: "SOLD",
      price: "₹23,00,000",
      size: "1,200 sqft",
      description: "Corner plot B1.",
    },
    {
      id: 6,
      svgId: "plot-6",
      svgRect: { x: 117, y: 231, width: 70, height: 70 },
      title: "Plot 06",
      status: "AVAILABLE",
      price: "₹22,00,000",
      size: "1,200 sqft",
      description: "Plot B2.",
    },
    {
      id: 7,
      svgId: "plot-7",
      svgRect: { x: 216, y: 231, width: 70, height: 70 },
      title: "Plot 07",
      status: "AVAILABLE",
      price: "₹22,00,000",
      size: "1,200 sqft",
      description: "Plot B3.",
    },
    {
      id: 8,
      svgId: "plot-8",
      svgRect: { x: 315, y: 231, width: 70, height: 70 },
      title: "Plot 08",
      status: "SOLD",
      price: "₹23,00,000",
      size: "1,200 sqft",
      description: "Corner plot B4.",
    },
  ],
};

// ===========================================
// All Sites
// ===========================================

export const SITES = {
  site1: SITE1,
  site2: SITE2,
};

// ===========================================
// Active Site (change this to switch sites)
// ===========================================

export const ACTIVE_SITE_KEY = "site2";

// Exported config for active site
const ACTIVE_SITE = SITES[ACTIVE_SITE_KEY];

export const DEFAULT_CENTER = ACTIVE_SITE.center;
export const SITE_PLAN_SVG_URL = ACTIVE_SITE.svgUrl;
export const SITE_PLAN_VIEWBOX = ACTIVE_SITE.viewBox;
export const SITE_BOUNDS = ACTIVE_SITE.bounds;
export const PLOTS_DATA = ACTIVE_SITE.plots;
