# PlotMap - Site Plan Visualization Platform

A modern, performant web application for visualizing and managing site plans with interactive plot management.

## 🏗️ Architecture

### Project Structure

```
src/
├── components/          # React components
│   ├── Map.jsx         # Main map container (simplified)
│   ├── Sidebar.jsx     # Sidebar for configuration
│   ├── PlotPopup.jsx   # Plot information popup
│   └── ...
├── hooks/              # Custom React hooks
│   ├── useMap.js       # Map initialization & management
│   ├── usePlotSelection.js  # Plot selection logic
│   └── useMapLayers.js # Layer visibility management
├── utils/              # Utility functions
│   ├── mapUtils.js     # Map-related utilities
│   ├── plotStyle.js    # Plot styling functions
│   ├── geojson.js      # GeoJSON manipulation
│   └── dxfParser.js    # DXF file parsing
├── config/             # Configuration files
│   └── mapConfig.js    # Map layer & view config
└── constants/          # Constants
    └── mapConstants.js # Map constants (statuses, colors)
```

## 🎯 Key Features

- **DXF File Import**: Upload AutoCAD DXF files and automatically extract plot boundaries
- **Interactive Maps**: OpenLayers-based map with satellite and street views
- **Plot Management**: Edit plot properties (title, status, price, size, description)
- **Real-time Updates**: Changes reflect immediately on the map
- **Responsive Design**: Works on desktop and mobile devices
- **Performance Optimized**: Memoization, code splitting, and efficient rendering

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn

### Installation

```bash
npm install
npm run dev
```

## 📦 Code Organization

### Custom Hooks

#### `useMap.js`

Manages OpenLayers map instance lifecycle:

- Initializes map with layers
- Creates vector source for plots
- Returns map refs for use in components

#### `usePlotSelection.js`

Handles plot selection logic:

- Manages selected plot state
- Handles map click events
- Updates plot styles on selection

#### `useMapLayers.js`

Manages layer visibility:

- Toggles between satellite and street views
- Updates layer visibility based on map type

### Utilities

#### `mapUtils.js`

Map-related helper functions:

- `loadGeoJSONToSource()` - Loads GeoJSON into vector source
- `fitMapToExtent()` - Fits map view to extent
- `centerMapOnSource()` - Centers map on vector source

#### `plotStyle.js`

Plot styling functions:

- `createPlotStyle()` - Creates OpenLayers style for plots
- Handles status-based coloring
- Manages selected/hover states

### Configuration

#### `mapConfig.js`

Centralized map configuration:

- Layer URLs and settings
- View constraints (zoom levels)
- Control options

## 🔧 Performance Optimizations

1. **Memoization**: Components wrapped with `React.memo()`
2. **useMemo**: Expensive calculations memoized (e.g., plots list)
3. **useCallback**: Event handlers memoized to prevent re-renders
4. **Code Splitting**: Hooks and utilities separated for lazy loading
5. **Efficient Rendering**: Only updates necessary parts of the map

## 📝 Development Guidelines

### Adding New Features

1. **New Hook**: Add to `src/hooks/`
2. **New Utility**: Add to `src/utils/`
3. **New Component**: Add to `src/components/`
4. **Configuration**: Update `src/config/` or `src/constants/`

### Code Style

- Use functional components with hooks
- Memoize expensive operations
- Keep components small and focused
- Extract reusable logic into hooks/utilities

## 🛠️ Technologies

- **React 18** - UI framework
- **OpenLayers** - Map rendering
- **Vite** - Build tool
- **Tailwind CSS** - Styling

## 📄 License

MIT
