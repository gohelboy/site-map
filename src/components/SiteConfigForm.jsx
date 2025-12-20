import { memo } from "react";
import {
  Upload,
  Image as ImageIcon,
  Info,
  MapPin,
  Compass,
  BarChart3,
} from "lucide-react";

/**
 * Form for site configuration and DXF upload
 */
export const SiteConfigForm = memo(function SiteConfigForm({
  siteConfig,
  onSiteConfigChange,
  onOpenDxfModal,
  geojsonData,
}) {
  const plotCount = geojsonData?.features?.length || 0;

  return (
    <div className="space-y-6">
      {/* Image Upload */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <Upload className="w-4 h-4 text-gray-400" />
          Upload Site Plan Image
        </label>

        {/* Image Upload Button */}
        <button
          onClick={onOpenDxfModal}
          className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-emerald-300 bg-emerald-50 rounded-xl hover:border-emerald-500 hover:bg-emerald-100 transition-colors group"
        >
          <ImageIcon className="w-12 h-12 text-emerald-500 mb-3 group-hover:scale-110 transition-transform" />
          <span className="text-base font-semibold text-emerald-700">
            Upload Site Plan Image
          </span>
          <span className="text-xs text-emerald-600 mt-1">
            Upload and position your site plan image
          </span>
        </button>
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
            <span>Upload your site plan image (PNG, JPG, etc.)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              2
            </span>
            <span>Enter corner coordinates from Google Maps</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              3
            </span>
            <span>Image appears on the map at the specified position!</span>
          </li>
        </ul>
      </div>

      {/* Site Name */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          Site Name
        </label>
        <input
          type="text"
          value={siteConfig.name || ""}
          onChange={(e) =>
            onSiteConfigChange({ ...siteConfig, name: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          placeholder="Enter site name"
        />
      </div>

      {/* Map Center */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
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
    </div>
  );
});

function StatCard({ label, value, color }) {
  return (
    <div className="text-center p-2 bg-white rounded-lg border border-gray-100">
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-500 uppercase font-medium">
        {label}
      </div>
    </div>
  );
}
