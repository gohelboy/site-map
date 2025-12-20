import { useState, memo } from "react";
import { Menu, X, Map, MapPin, Download, Upload, Sparkles } from "lucide-react";
import { SiteConfigForm } from "./SiteConfigForm";
import { PlotList } from "./PlotList";

/**
 * Premium Sidebar with glassmorphism and enhanced UX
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
  dxfSourceData,
  imageSourceData,
  plotOverrides,
  borderGeoJSON,
  onImportConfig,
}) {
  const [activeTab, setActiveTab] = useState("site");

  const handleExportConfig = () => {
    if (!geojsonData && !imageData) {
      alert("No data to export. Please upload DXF or image first.");
      return;
    }

    const exportData = {
      version: "1.0",
      siteConfig,
      geojson: geojsonData,
      plotOverrides,
      imageData,
      imageSourceData,
      dxfSourceData,
      dxfBounds,
      borderGeoJSON,
      exportedAt: new Date().toISOString(),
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

  const handleImportConfig = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const configData = JSON.parse(event.target?.result);
          if (onImportConfig) {
            onImportConfig(configData);
            alert("Configuration imported successfully!");
          }
        } catch (error) {
          alert(
            "Failed to import configuration. Please check the file format."
          );
          if (process.env.NODE_ENV === "development") {
            console.error(error);
          }
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 sm:top-5 sm:left-5 z-50 p-3 sm:p-3.5 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 border border-gray-100 group touch-manipulation"
        aria-label="Open sidebar"
      >
        <Menu className="w-5 h-5 sm:w-5 sm:h-5 text-gray-700 group-hover:text-emerald-600 transition-colors" />
      </button>
    );
  }

  return (
    <div className="fixed top-0 left-0 h-full w-full sm:w-96 bg-white/95 backdrop-blur-xl shadow-2xl z-50 flex flex-col animate-slide-in border-r border-gray-100">
      {/* Premium Header */}
      <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100/50 shrink-0 bg-gradient-to-br from-white to-gray-50/50">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50 transition-all">
              <Map className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-400 rounded-full border-2 border-white animate-pulse-glow" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold gradient-text truncate">
              PlotMap
            </h2>
            <p className="text-[9px] sm:text-[10px] text-gray-500 font-medium uppercase tracking-wider hidden xs:block">
              Premium Site Manager
            </p>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="p-2 sm:p-2.5 hover:bg-gray-100/80 rounded-xl transition-all hover:scale-110 active:scale-95 btn-press group shrink-0 touch-manipulation"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5 text-gray-600 group-hover:text-gray-900 transition-colors" />
        </button>
      </div>

      {/* Premium Tabs */}
      <div className="flex border-b border-gray-100/50 shrink-0 bg-gradient-to-b from-white to-gray-50/30">
        <TabButton
          active={activeTab === "site"}
          onClick={() => setActiveTab("site")}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden xs:inline">Site Config</span>
          <span className="xs:hidden">Config</span>
        </TabButton>
        <TabButton
          active={activeTab === "plots"}
          onClick={() => setActiveTab("plots")}
        >
          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden xs:inline">Plots ({plots.length})</span>
          <span className="xs:hidden">({plots.length})</span>
        </TabButton>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-gradient-to-b from-white via-gray-50/30 to-white">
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

      {/* Premium Footer */}
      <div className="p-4 sm:p-5 border-t border-gray-100/50 space-y-2 sm:space-y-3 shrink-0 bg-gradient-to-t from-white to-gray-50/30">
        {geojsonData && onCenterMap && (
          <button
            onClick={onCenterMap}
            className="w-full flex items-center justify-center gap-2 sm:gap-2.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold hover:from-emerald-700 hover:to-green-700 transition-all shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.02] active:scale-[0.98] btn-press group touch-manipulation"
          >
            <MapPin className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Go to Site on Map</span>
            <span className="sm:hidden">Go to Site</span>
          </button>
        )}
        <button
          onClick={handleImportConfig}
          className="w-full flex items-center justify-center gap-2 sm:gap-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-[0.98] btn-press group touch-manipulation mb-2 sm:mb-3"
        >
          <Upload className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          <span className="hidden sm:inline">Import Config</span>
          <span className="sm:hidden">Import</span>
        </button>
        <button
          onClick={handleExportConfig}
          disabled={!geojsonData && !imageData}
          className="w-full flex items-center justify-center gap-2 sm:gap-2.5 bg-gradient-to-r from-gray-800 to-gray-900 text-white py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold hover:from-gray-900 hover:to-black transition-all shadow-lg shadow-gray-900/20 hover:shadow-gray-900/30 hover:scale-[1.02] active:scale-[0.98] btn-press disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group touch-manipulation"
        >
          <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          <span className="hidden sm:inline">Export Config</span>
          <span className="sm:hidden">Export</span>
        </button>
      </div>
    </div>
  );
});

// Premium Tab Button Component
function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-3 sm:py-4 text-xs sm:text-sm font-semibold transition-all relative group flex items-center justify-center gap-1.5 sm:gap-2 touch-manipulation ${
        active ? "text-emerald-600" : "text-gray-500 hover:text-gray-700"
      }`}
    >
      <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
        {children}
      </span>
      <span
        className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-green-600 transition-all duration-300 ease-out rounded-t-full ${
          active
            ? "scale-x-100 opacity-100"
            : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
        }`}
      />
      {active && (
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-transparent rounded-t-xl" />
      )}
    </button>
  );
}
