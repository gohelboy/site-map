import { useState, memo } from "react";
import { Menu, X, Map, MapPin, Download } from "lucide-react";
import { SiteConfigForm } from "./SiteConfigForm";
import { PlotList } from "./PlotList";

/**
 * Main sidebar for site configuration and plot management
 */
export const Sidebar = memo(function Sidebar({
  siteConfig,
  onSiteConfigChange,
  plots,
  onPlotUpdate,
  isOpen,
  onToggle,
  onOpenDxfModal,
  onOpenImageModal,
  onCenterMap,
  geojsonData,
  imageData,
  dxfBounds,
  onImageBoundsUpdate,
  onDxfBoundsUpdate,
}) {
  const [activeTab, setActiveTab] = useState("site");

  const handleExportConfig = () => {
    if (!geojsonData) return;

    const exportData = {
      siteConfig,
      geojson: geojsonData,
    };

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${siteConfig.name || "site"}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 p-3 bg-white rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 btn-press"
        aria-label="Open sidebar"
      >
        <Menu className="w-6 h-6 text-gray-700" />
      </button>
    );
  }

  return (
    <div className="fixed top-0 left-0 h-full w-full sm:w-80 bg-white shadow-2xl z-50 flex flex-col animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-linear-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20">
            <Map className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-bold gradient-text">PlotMap</h2>
        </div>
        <button
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors btn-press"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 shrink-0">
        <TabButton
          active={activeTab === "site"}
          onClick={() => setActiveTab("site")}
        >
          Site Config
        </TabButton>
        <TabButton
          active={activeTab === "plots"}
          onClick={() => setActiveTab("plots")}
        >
          Plots ({plots.length})
        </TabButton>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "site" ? (
          <SiteConfigForm
            siteConfig={siteConfig}
            onSiteConfigChange={onSiteConfigChange}
            onOpenDxfModal={onOpenDxfModal}
            onOpenImageModal={onOpenImageModal}
            geojsonData={geojsonData}
            imageData={imageData}
            dxfBounds={dxfBounds}
            onImageBoundsUpdate={onImageBoundsUpdate}
            onDxfBoundsUpdate={onDxfBoundsUpdate}
          />
        ) : (
          <PlotList plots={plots} onPlotUpdate={onPlotUpdate} />
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100 space-y-2 shrink-0">
        {geojsonData && onCenterMap && (
          <button
            onClick={onCenterMap}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors btn-press"
          >
            <MapPin className="w-4 h-4" />
            Go to Site on Map
          </button>
        )}
        <button
          onClick={handleExportConfig}
          disabled={!geojsonData}
          className="w-full flex items-center justify-center gap-2 bg-gray-800 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-black transition-colors btn-press disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export Config
        </button>
      </div>
    </div>
  );
});

// Tab button component
function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-3 text-sm font-semibold transition-colors relative group ${
        active ? "text-emerald-600" : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {children}
      <span
        className={`absolute bottom-0 left-0 w-full h-0.5 bg-emerald-500 transition-transform duration-300 ease-out ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </button>
  );
}
