import { memo } from "react";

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
      {/* DXF Upload */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <UploadIcon className="w-4 h-4 text-gray-400" />
          Import Site Plan
        </label>

        {/* DXF Upload Button */}
        <button
          onClick={onOpenDxfModal}
          className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-emerald-300 bg-emerald-50 rounded-xl hover:border-emerald-500 hover:bg-emerald-100 transition-colors group"
        >
          <DxfIcon className="w-12 h-12 text-emerald-500 mb-3 group-hover:scale-110 transition-transform" />
          <span className="text-base font-semibold text-emerald-700">
            Upload AutoCAD DXF
          </span>
          <span className="text-xs text-emerald-600 mt-1">
            Import site plan from CAD software
          </span>
        </button>

        {geojsonData && (
          <p className="text-xs text-emerald-600 mt-3 flex items-center gap-1">
            <CheckIcon className="w-4 h-4" />
            {plotCount} plots loaded
          </p>
        )}
      </div>

      {/* How it works */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-emerald-800 mb-3 flex items-center gap-2">
          <InfoIcon className="w-4 h-4" />
          How It Works
        </h4>
        <ul className="text-xs text-emerald-700 space-y-2">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              1
            </span>
            <span>Get DXF file from your AutoCAD designer</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-700 text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5">
              2
            </span>
            <span>Upload and select the layer containing plots</span>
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
            <span>Plots appear on the map automatically!</span>
          </li>
        </ul>
      </div>

      {/* Site Name */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <MapPinIcon className="w-4 h-4 text-gray-400" />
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
          <CompassIcon className="w-4 h-4 text-gray-400" />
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
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
            <StatsIcon className="w-4 h-4 text-gray-400" />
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

// Icons
function UploadIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
      />
    </svg>
  );
}

function DxfIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
      />
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function InfoIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function MapPinIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function CompassIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
      />
    </svg>
  );
}

function StatsIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  );
}
