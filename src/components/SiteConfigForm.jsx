import { memo, useCallback } from "react";

/**
 * Premium site configuration form
 */
export const SiteConfigForm = memo(function SiteConfigForm({
  siteConfig,
  onSiteConfigChange,
}) {
  const handleSvgUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const svgText = event.target?.result;
        if (typeof svgText === "string") {
          const parser = new DOMParser();
          const doc = parser.parseFromString(svgText, "image/svg+xml");
          const svg = doc.querySelector("svg");
          const viewBox = svg?.getAttribute("viewBox") || "0 0 1000 1000";

          const blob = new Blob([svgText], { type: "image/svg+xml" });
          const url = URL.createObjectURL(blob);

          onSiteConfigChange({
            ...siteConfig,
            svgUrl: url,
            viewBox,
            name: file.name.replace(".svg", ""),
          });
        }
      };
      reader.readAsText(file);
    },
    [siteConfig, onSiteConfigChange]
  );

  const handleBoundsChange = useCallback(
    (key, value) => {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        onSiteConfigChange({
          ...siteConfig,
          bounds: { ...siteConfig.bounds, [key]: numValue },
        });
      }
    },
    [siteConfig, onSiteConfigChange]
  );

  const handleCenterChange = useCallback(
    (key, value) => {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        onSiteConfigChange({
          ...siteConfig,
          center: { ...siteConfig.center, [key]: numValue },
        });
      }
    },
    [siteConfig, onSiteConfigChange]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* SVG Upload */}
      <FormSection
        title="Site Plan"
        description="Upload your SVG with plot-1, plot-2, etc."
        icon={<UploadCloudIcon />}
      >
        <label className="group flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-all">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center mb-3 transition-colors">
              <UploadIcon />
            </div>
            <span className="text-sm font-medium text-gray-600 group-hover:text-emerald-600">
              {siteConfig.svgUrl ? "Replace SVG" : "Upload SVG"}
            </span>
            <span className="text-xs text-gray-400 mt-1">
              Click or drag & drop
            </span>
          </div>
          <input
            type="file"
            accept=".svg"
            onChange={handleSvgUpload}
            className="hidden"
          />
        </label>
        {siteConfig.svgUrl && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-emerald-50 rounded-xl">
            <CheckCircleIcon />
            <span className="text-sm font-medium text-emerald-700">
              {siteConfig.name || "SVG loaded"}
            </span>
          </div>
        )}
      </FormSection>

      {/* Site Name */}
      <FormSection
        title="Site Name"
        description="Give your site a memorable name"
        icon={<TagIcon />}
      >
        <input
          type="text"
          value={siteConfig.name || ""}
          onChange={(e) =>
            onSiteConfigChange({ ...siteConfig, name: e.target.value })
          }
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
          placeholder="e.g., Tower Chok Phase 1"
        />
      </FormSection>

      {/* Map Center */}
      <FormSection
        title="Map Center"
        description="Geographic center point"
        icon={<MapPinIcon />}
      >
        <div className="grid grid-cols-2 gap-3">
          <CoordInput
            label="Latitude"
            value={siteConfig.center?.lat}
            onChange={(v) => handleCenterChange("lat", v)}
            placeholder="20.90935"
          />
          <CoordInput
            label="Longitude"
            value={siteConfig.center?.lng}
            onChange={(v) => handleCenterChange("lng", v)}
            placeholder="70.36553"
          />
        </div>
      </FormSection>

      {/* Bounds */}
      <FormSection
        title="SVG Bounds"
        description="Geographic boundaries of the overlay"
        icon={<BoundingBoxIcon />}
      >
        <div className="grid grid-cols-2 gap-3">
          <CoordInput
            label="North"
            value={siteConfig.bounds?.north}
            onChange={(v) => handleBoundsChange("north", v)}
            placeholder="20.90978"
          />
          <CoordInput
            label="South"
            value={siteConfig.bounds?.south}
            onChange={(v) => handleBoundsChange("south", v)}
            placeholder="20.90892"
          />
          <CoordInput
            label="East"
            value={siteConfig.bounds?.east}
            onChange={(v) => handleBoundsChange("east", v)}
            placeholder="70.36577"
          />
          <CoordInput
            label="West"
            value={siteConfig.bounds?.west}
            onChange={(v) => handleBoundsChange("west", v)}
            placeholder="70.36530"
          />
        </div>
      </FormSection>

      {/* ViewBox */}
      {siteConfig.viewBox && (
        <FormSection
          title="ViewBox"
          description="Automatically detected from SVG"
          icon={<CodeIcon />}
        >
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
            <code className="text-sm font-mono text-gray-600 flex-1">
              {siteConfig.viewBox}
            </code>
            <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">
              Read-only
            </span>
          </div>
        </FormSection>
      )}
    </div>
  );
});

// Form section wrapper
function FormSection({ title, description, icon, children }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
      <div className="pl-11">{children}</div>
    </div>
  );
}

// Coordinate input
function CoordInput({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">
        {label}
      </label>
      <input
        type="number"
        step="0.000001"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
      />
    </div>
  );
}

// Icons
function UploadCloudIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
      />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg
      className="w-6 h-6 text-gray-400 group-hover:text-emerald-500 transition-colors"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg
      className="w-5 h-5 text-emerald-600"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
      />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function BoundingBoxIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 5a1 1 0 011-1h4a1 1 0 010 2H6v3a1 1 0 01-2 0V5zM4 19a1 1 0 001 1h4a1 1 0 000-2H6v-3a1 1 0 00-2 0v4zM20 5a1 1 0 00-1-1h-4a1 1 0 000 2h3v3a1 1 0 002 0V5zM20 19a1 1 0 01-1 1h-4a1 1 0 010-2h3v-3a1 1 0 012 0v4z"
      />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg
      className="w-4 h-4 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
      />
    </svg>
  );
}
