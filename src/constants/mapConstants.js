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
// TOWER CHOK Configuration (from KML)
// ===========================================

const TOWER_CHOK = {
  name: "Tower Chok",
  center: { lat: 20.90935431, lng: 70.36553543 },
  svgUrl: "/tower-chok.svg",
  viewBox: "0 0 530 1048",
  bounds: {
    north: 20.90978495,
    south: 20.90892368,
    east: 70.36576645,
    west: 70.36530442,
  },
  plots: [
    {
      id: 1,
      svgId: "plot-1",
      title: "Shop 1",
      status: "AVAILABLE",
      price: "₹15,00,000",
      size: "800 sqft",
      description: "Ground floor shop, main road facing.",
    },
    {
      id: 2,
      svgId: "plot-2",
      title: "Shop 2",
      status: "SOLD",
      price: "₹14,50,000",
      size: "780 sqft",
      description: "Ground floor shop.",
    },
    {
      id: 3,
      svgId: "plot-3",
      title: "Shop 3",
      status: "AVAILABLE",
      price: "₹14,00,000",
      size: "760 sqft",
      description: "Ground floor shop.",
    },
    {
      id: 4,
      svgId: "plot-4",
      title: "Shop 4",
      status: "AVAILABLE",
      price: "₹13,50,000",
      size: "750 sqft",
      description: "Ground floor shop, near temple.",
    },
    {
      id: 5,
      svgId: "plot-5",
      title: "Shop 5",
      status: "SOLD",
      price: "₹25,00,000",
      size: "1,500 sqft",
      description: "Large L-shaped commercial space.",
    },
  ],
};

// ===========================================
// All Sites
// ===========================================

export const SITES = {
  towerChok: TOWER_CHOK,
};

// ===========================================
// Active Site (change this to switch sites)
// ===========================================

export const ACTIVE_SITE_KEY = "towerChok";

// Exported config for active site
const ACTIVE_SITE = SITES[ACTIVE_SITE_KEY];

export const DEFAULT_CENTER = ACTIVE_SITE.center;
export const SITE_PLAN_SVG_URL = ACTIVE_SITE.svgUrl;
export const SITE_PLAN_VIEWBOX = ACTIVE_SITE.viewBox;
export const SITE_BOUNDS = ACTIVE_SITE.bounds;
export const PLOTS_DATA = ACTIVE_SITE.plots;
