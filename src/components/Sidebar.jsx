import { useState, memo } from "react";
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
  onCenterMap,
  geojsonData,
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
        <MenuIcon className="w-6 h-6 text-gray-700" />
      </button>
    );
  }

  return (
    <div className="fixed top-0 left-0 h-full w-full sm:w-80 bg-white shadow-2xl z-50 flex flex-col animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-linear-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20">
            <LogoIcon className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-bold gradient-text">PlotMap</h2>
        </div>
        <button
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors btn-press"
          aria-label="Close sidebar"
        >
          <CloseIcon className="w-5 h-5 text-gray-600" />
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
            geojsonData={geojsonData}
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
            <MapPinIcon className="w-4 h-4" />
            Go to Site on Map
          </button>
        )}
        <button
          onClick={handleExportConfig}
          disabled={!geojsonData}
          className="w-full flex items-center justify-center gap-2 bg-gray-800 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-black transition-colors btn-press disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ExportIcon className="w-4 h-4" />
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

// Icons
function MenuIcon({ className }) {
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
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function LogoIcon({ className }) {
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
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  );
}

function CloseIcon({ className }) {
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
        d="M6 18L18 6M6 6l12 12"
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

function ExportIcon({ className }) {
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
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );
}
