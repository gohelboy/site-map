import { memo } from "react";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Check,
  Info,
  MapPin,
  Compass,
  BarChart3,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Navigation,
} from "lucide-react";

/**
 * Form for site configuration and DXF upload
 */
export const SiteConfigForm = memo(function SiteConfigForm({
  siteConfig,
  onSiteConfigChange,
  onOpenDxfModal,
  onOpenImageModal,
  geojsonData,
  imageData,
  dxfBounds,
  onImageBoundsUpdate,
  onDxfBoundsUpdate,
}) {
  const plotCount = geojsonData?.features?.length || 0;

  return (
    <div className="space-y-6">
      {/* DXF Upload */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <Upload className="w-4 h-4 text-gray-400" />
          Import Site Plan
        </label>

        {/* DXF Upload Button */}
        <button
          onClick={onOpenDxfModal}
          className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-emerald-300 bg-emerald-50 rounded-xl hover:border-emerald-500 hover:bg-emerald-100 transition-colors group mb-3"
        >
          <FileText className="w-12 h-12 text-emerald-500 mb-3 group-hover:scale-110 transition-transform" />
          <span className="text-base font-semibold text-emerald-700">
            Upload AutoCAD DXF
          </span>
          <span className="text-xs text-emerald-600 mt-1">
            Import site plan from CAD software
          </span>
        </button>

        {/* Image Upload Button */}
        <button
          onClick={onOpenImageModal}
          className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl hover:border-blue-500 hover:bg-blue-100 transition-colors group"
        >
          <ImageIcon className="w-12 h-12 text-blue-500 mb-3 group-hover:scale-110 transition-transform" />
          <span className="text-base font-semibold text-blue-700">
            Upload Site Plan Image
          </span>
          <span className="text-xs text-blue-600 mt-1">
            Upload and position your site plan image
          </span>
        </button>

        {geojsonData && (
          <p className="text-xs text-emerald-600 mt-3 flex items-center gap-1">
            <Check className="w-4 h-4" />
            {plotCount} plots loaded
          </p>
        )}
      </div>

      {/* How it works */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-emerald-800 mb-3 flex items-center gap-2">
          <Info className="w-4 h-4" />
          How It Works
        </h4>
        <ul className="text-xs text-emerald-700 space-y-2">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              1
            </span>
            <span>
              Get DXF file from your AutoCAD designer OR upload an image
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              2
            </span>
            <span>
              Upload and select the layer containing plots (DXF) or enter
              coordinates (Image)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              3
            </span>
            <span>Enter corner coordinates from Google Maps</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              4
            </span>
            <span>Plots/image appear on the map automatically!</span>
          </li>
        </ul>
      </div>

      {/* Site Name */}
      <div className="bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-100">
        <label className="text-xs font-semibold text-gray-500 uppercase mb-2 sm:mb-3 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
          Site Name
        </label>
        <input
          type="text"
          value={siteConfig.name || ""}
          onChange={(e) =>
            onSiteConfigChange({ ...siteConfig, name: e.target.value })
          }
          className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors touch-manipulation"
          placeholder="Enter site name"
        />
      </div>

      {/* Image Position Adjustment */}
      {imageData && (
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
          <label className="text-xs font-semibold text-blue-700 uppercase mb-3 flex items-center gap-2">
            <Move className="w-4 h-4 text-blue-600" />
            Adjust Image Position
          </label>
          <p className="text-xs text-blue-600 mb-3">
            Manually adjust the image position by changing corner coordinates
          </p>

          <CoordinateInput
            label="Southwest Corner (Bottom-Left)"
            lat={imageData.geoBounds?.sw?.lat}
            lng={imageData.geoBounds?.sw?.lng}
            corner="sw"
            onLatChange={(lat) =>
              onImageBoundsUpdate({
                ...imageData.geoBounds,
                sw: { ...imageData.geoBounds.sw, lat },
              })
            }
            onLngChange={(lng) =>
              onImageBoundsUpdate({
                ...imageData.geoBounds,
                sw: { ...imageData.geoBounds.sw, lng },
              })
            }
            className="mb-3"
          />
          <CoordinateInput
            label="Northeast Corner (Top-Right)"
            lat={imageData.geoBounds?.ne?.lat}
            lng={imageData.geoBounds?.ne?.lng}
            corner="ne"
            onLatChange={(lat) =>
              onImageBoundsUpdate({
                ...imageData.geoBounds,
                ne: { ...imageData.geoBounds.ne, lat },
              })
            }
            onLngChange={(lng) =>
              onImageBoundsUpdate({
                ...imageData.geoBounds,
                ne: { ...imageData.geoBounds.ne, lng },
              })
            }
          />
        </div>
      )}

      {/* DXF Plots Position Adjustment */}
      {geojsonData && dxfBounds && (
        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
          <label className="text-xs font-semibold text-emerald-700 uppercase mb-3 flex items-center gap-2">
            <Move className="w-4 h-4 text-emerald-600" />
            Adjust DXF Plots Position
          </label>
          <p className="text-xs text-emerald-600 mb-3">
            Manually adjust the plots position by changing corner coordinates
          </p>

          <CoordinateInput
            label="Southwest Corner (Bottom-Left)"
            lat={dxfBounds?.sw?.lat}
            lng={dxfBounds?.sw?.lng}
            corner="sw"
            onLatChange={(lat) =>
              onDxfBoundsUpdate({
                ...dxfBounds,
                sw: { ...dxfBounds.sw, lat },
              })
            }
            onLngChange={(lng) =>
              onDxfBoundsUpdate({
                ...dxfBounds,
                sw: { ...dxfBounds.sw, lng },
              })
            }
            className="mb-3"
          />
          <CoordinateInput
            label="Northeast Corner (Top-Right)"
            lat={dxfBounds?.ne?.lat}
            lng={dxfBounds?.ne?.lng}
            corner="ne"
            onLatChange={(lat) =>
              onDxfBoundsUpdate({
                ...dxfBounds,
                ne: { ...dxfBounds.ne, lat },
              })
            }
            onLngChange={(lng) =>
              onDxfBoundsUpdate({
                ...dxfBounds,
                ne: { ...dxfBounds.ne, lng },
              })
            }
          />
        </div>
      )}

      {/* Map Center */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-gray-400" />
          Default Map Center
        </label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">
              Longitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={siteConfig.center?.[0] || ""}
              onChange={(e) => {
                const newCenter = [...(siteConfig.center || [0, 0])];
                newCenter[0] = parseFloat(e.target.value) || 0;
                onSiteConfigChange({ ...siteConfig, center: newCenter });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">
              Latitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={siteConfig.center?.[1] || ""}
              onChange={(e) => {
                const newCenter = [...(siteConfig.center || [0, 0])];
                newCenter[1] = parseFloat(e.target.value) || 0;
                onSiteConfigChange({ ...siteConfig, center: newCenter });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors font-mono"
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      {geojsonData && (
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <label className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            Site Statistics
          </label>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Total" value={plotCount} color="text-gray-700" />
            <StatCard
              label="Available"
              value={
                geojsonData.features.filter(
                  (f) => f.properties.status === "AVAILABLE"
                ).length
              }
              color="text-emerald-600"
            />
            <StatCard
              label="Sold"
              value={
                geojsonData.features.filter(
                  (f) => f.properties.status === "SOLD"
                ).length
              }
              color="text-red-600"
            />
          </div>
        </div>
      )}
    </div>
  );
});

// Helper component for coordinate inputs with directional indicators
function CoordinateInput({
  label,
  lat,
  lng,
  onLatChange,
  onLngChange,
  className = "",
  corner = "sw", // "sw" or "ne" to determine which corner
}) {
  // Determine direction indicators based on corner
  const isSouthwest = corner === "sw";
  const isNortheast = corner === "ne";

  return (
    <div
      className={`bg-white rounded-xl p-4 border border-gray-200 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg">
          <Navigation className="w-3.5 h-3.5 text-blue-600" />
        </div>
        <label className="block text-xs font-semibold text-gray-700">
          {label}
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Latitude Input with North/South Indicator */}
        <div className="relative">
          <div className="flex items-center gap-1 sm:gap-1.5 mb-1 sm:mb-1.5">
            {isNortheast ? (
              <ArrowUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600 shrink-0" />
            ) : (
              <ArrowDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-red-600 shrink-0" />
            )}
            <label className="block text-[9px] sm:text-[10px] font-semibold text-gray-600 uppercase tracking-wide truncate">
              <span className="hidden xs:inline">
                Latitude {isNortheast ? "(North ↑)" : "(South ↓)"}
              </span>
              <span className="xs:hidden">
                Lat {isNortheast ? "(N↑)" : "(S↓)"}
              </span>
            </label>
          </div>
          <div className="relative">
            <input
              type="number"
              step="0.000001"
              value={lat || ""}
              onChange={(e) => onLatChange(parseFloat(e.target.value) || 0)}
              className="w-full pl-7 sm:pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-[11px] sm:text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono bg-gray-50/50 transition-colors touch-manipulation"
            />
            <div className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {isNortheast ? (
                <ArrowUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600" />
              ) : (
                <ArrowDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-600" />
              )}
            </div>
          </div>
          <p className="text-[8px] sm:text-[9px] text-gray-400 mt-1 line-clamp-1">
            {isNortheast ? "Increase = Move North" : "Decrease = Move South"}
          </p>
        </div>

        {/* Longitude Input with East/West Indicator */}
        <div className="relative">
          <div className="flex items-center gap-1 sm:gap-1.5 mb-1 sm:mb-1.5">
            {isNortheast ? (
              <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600 shrink-0" />
            ) : (
              <ArrowLeft className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-600 shrink-0" />
            )}
            <label className="block text-[9px] sm:text-[10px] font-semibold text-gray-600 uppercase tracking-wide truncate">
              <span className="hidden xs:inline">
                Longitude {isNortheast ? "(East →)" : "(West ←)"}
              </span>
              <span className="xs:hidden">
                Lng {isNortheast ? "(E→)" : "(W←)"}
              </span>
            </label>
          </div>
          <div className="relative">
            <input
              type="number"
              step="0.000001"
              value={lng || ""}
              onChange={(e) => onLngChange(parseFloat(e.target.value) || 0)}
              className="w-full pl-7 sm:pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-[11px] sm:text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono bg-gray-50/50 transition-colors touch-manipulation"
            />
            <div className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {isNortheast ? (
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600" />
              ) : (
                <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600" />
              )}
            </div>
          </div>
          <p className="text-[8px] sm:text-[9px] text-gray-400 mt-1 line-clamp-1">
            {isNortheast ? "Increase = Move East" : "Decrease = Move West"}
          </p>
        </div>
      </div>

      {/* Visual Compass Indicator */}
      <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-100">
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <ArrowUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
            <span className="text-[7px] sm:text-[8px] text-gray-400 font-medium">
              N
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-0.5 sm:gap-1">
              <ArrowLeft className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
              <span className="text-[7px] sm:text-[8px] text-gray-400 font-medium">
                W
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-white flex items-center justify-center relative">
              <div
                className={`absolute ${
                  isSouthwest ? "bottom-0.5 left-0.5" : "top-0.5 right-0.5"
                } w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                  isSouthwest ? "bg-blue-500" : "bg-emerald-500"
                } shadow-sm`}
              />
              <Navigation className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
            </div>
            <div className="flex flex-col items-center gap-0.5 sm:gap-1">
              <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
              <span className="text-[7px] sm:text-[8px] text-gray-400 font-medium">
                E
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <ArrowDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
            <span className="text-[7px] sm:text-[8px] text-gray-400 font-medium">
              S
            </span>
          </div>
        </div>
        <p className="text-center text-[8px] sm:text-[9px] text-gray-500 mt-1.5 sm:mt-2 px-1">
          {isSouthwest
            ? "Adjusting Bottom-Left Corner"
            : "Adjusting Top-Right Corner"}
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="text-center p-1.5 sm:p-2 bg-white rounded-lg border border-gray-100">
      <div className={`text-lg sm:text-xl font-bold ${color}`}>{value}</div>
      <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase font-medium">
        {label}
      </div>
    </div>
  );
}
