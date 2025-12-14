/**
 * Site configuration form
 */
export function SiteConfigForm({ siteConfig, onSiteConfigChange }) {
  const handleSvgUpload = (e) => {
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
  };

  const handleBoundsChange = (key, value) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      onSiteConfigChange({
        ...siteConfig,
        bounds: { ...siteConfig.bounds, [key]: numValue },
      });
    }
  };

  const handleCenterChange = (key, value) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      onSiteConfigChange({
        ...siteConfig,
        center: { ...siteConfig.center, [key]: numValue },
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* SVG Upload */}
      <FormSection label="Upload SVG">
        <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
          <div className="text-center">
            <UploadIcon />
            <span className="text-xs text-gray-500 mt-1">
              Click to upload SVG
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
          <p className="text-xs text-green-600 mt-2">
            ✓ {siteConfig.name || "SVG loaded"}
          </p>
        )}
      </FormSection>

      {/* Site Name */}
      <FormSection label="Site Name">
        <input
          type="text"
          value={siteConfig.name || ""}
          onChange={(e) =>
            onSiteConfigChange({ ...siteConfig, name: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Enter site name"
        />
      </FormSection>

      {/* Map Center */}
      <FormSection label="Map Center">
        <div className="grid grid-cols-2 gap-2">
          <CoordInput
            label="Latitude"
            value={siteConfig.center?.lat}
            onChange={(v) => handleCenterChange("lat", v)}
          />
          <CoordInput
            label="Longitude"
            value={siteConfig.center?.lng}
            onChange={(v) => handleCenterChange("lng", v)}
          />
        </div>
      </FormSection>

      {/* Bounds */}
      <FormSection label="SVG Bounds (Lat/Lng)">
        <div className="grid grid-cols-2 gap-2">
          <CoordInput
            label="North"
            value={siteConfig.bounds?.north}
            onChange={(v) => handleBoundsChange("north", v)}
          />
          <CoordInput
            label="South"
            value={siteConfig.bounds?.south}
            onChange={(v) => handleBoundsChange("south", v)}
          />
          <CoordInput
            label="East"
            value={siteConfig.bounds?.east}
            onChange={(v) => handleBoundsChange("east", v)}
          />
          <CoordInput
            label="West"
            value={siteConfig.bounds?.west}
            onChange={(v) => handleBoundsChange("west", v)}
          />
        </div>
      </FormSection>

      {/* ViewBox */}
      {siteConfig.viewBox && (
        <FormSection label="ViewBox (from SVG)">
          <input
            type="text"
            value={siteConfig.viewBox}
            readOnly
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
          />
        </FormSection>
      )}
    </div>
  );
}

// Helper components
function FormSection({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function CoordInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-[10px] text-gray-400 mb-1">{label}</label>
      <input
        type="number"
        step="0.000001"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
  );
}

function UploadIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-8 h-8 mx-auto text-gray-400"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  );
}
