import { useState } from "react";
import { SiteConfigForm } from "./SiteConfigForm";
import { PlotList } from "./PlotList";

/**
 * Sidebar component for site and plot management
 */
export function Sidebar({
  siteConfig,
  onSiteConfigChange,
  plots,
  onPlotUpdate,
  isOpen,
  onToggle,
  svgContent,
  svgViewBox,
  onCenterMap,
}) {
  const [activeTab, setActiveTab] = useState("site");

  if (!isOpen) {
    return <SidebarToggle onClick={onToggle} />;
  }

  return (
    <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Site Manager</h2>
        <button
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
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
          />
        ) : (
          <PlotList
            plots={plots}
            onPlotUpdate={onPlotUpdate}
            svgContent={svgContent}
            svgViewBox={svgViewBox}
          />
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        {siteConfig.svgUrl && onCenterMap && (
          <button
            onClick={onCenterMap}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <LocationIcon />
            Go to Site on Map
          </button>
        )}
        <button
          onClick={() => exportConfig(siteConfig, plots)}
          className="w-full bg-gray-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-black transition-colors"
        >
          Export Config
        </button>
      </div>
    </div>
  );
}

// Sub-components
function SidebarToggle({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed top-4 left-4 z-50 bg-white rounded-lg shadow-lg p-3 hover:bg-gray-50 transition-colors"
    >
      <MenuIcon />
    </button>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-3 text-sm font-medium transition-colors ${
        active
          ? "text-blue-600 border-b-2 border-blue-600"
          : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}

// Icons
function MenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-6 h-6"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-5 h-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-4 h-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
}

// Helper function
function exportConfig(siteConfig, plots) {
  const config = {
    ...siteConfig,
    plots: plots.map(({ svgRect, ...rest }) => rest),
  };
  const json = JSON.stringify(config, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${siteConfig.name || "site"}-config.json`;
  a.click();
  URL.revokeObjectURL(url);
}
