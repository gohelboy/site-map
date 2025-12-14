import { memo, useCallback, useState } from "react";
import { PlotList } from "./PlotList";
import { SiteConfigForm } from "./SiteConfigForm";

/**
 * Premium sidebar with branding and mobile support
 */
export const Sidebar = memo(function Sidebar({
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

  const handleExport = useCallback(() => {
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
  }, [siteConfig, plots]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Toggle button - visible when sidebar is closed */}
      {!isOpen && <SidebarToggle onClick={onToggle} />}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50 flex flex-col
          w-full sm:w-96 lg:w-80
          bg-white shadow-2xl
          transform transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Header with branding */}
        <header className="shrink-0 border-b border-gray-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Logo />
              <div>
                <h1 className="text-lg font-bold text-gray-900">PlotMap</h1>
                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                  Site Manager
                </p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              aria-label="Close sidebar"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex px-4 gap-1">
            <TabButton
              active={activeTab === "site"}
              onClick={() => setActiveTab("site")}
              icon={<SettingsIcon />}
            >
              Configuration
            </TabButton>
            <TabButton
              active={activeTab === "plots"}
              onClick={() => setActiveTab("plots")}
              icon={<GridIcon />}
              badge={plots.length}
            >
              Plots
            </TabButton>
          </div>
        </header>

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

        {/* Footer actions */}
        <footer className="shrink-0 p-4 border-t border-gray-100 space-y-3 bg-gray-50/50">
          {siteConfig.svgUrl && onCenterMap && (
            <button
              onClick={onCenterMap}
              className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-emerald-500 to-green-600 text-white py-3 px-4 rounded-xl text-sm font-semibold shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 transition-all btn-press"
            >
              <LocationIcon />
              Center on Site
            </button>
          )}
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3 px-4 rounded-xl text-sm font-semibold hover:bg-black transition-colors btn-press"
          >
            <DownloadIcon />
            Export Configuration
          </button>

          {/* Stats bar */}
          {plots.length > 0 && (
            <div className="flex items-center justify-center gap-4 pt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {plots.filter((p) => p.status === "AVAILABLE").length} Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {plots.filter((p) => p.status === "SOLD").length} Sold
              </span>
            </div>
          )}
        </footer>
      </aside>
    </>
  );
});

// Toggle button component
function SidebarToggle({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed top-4 left-4 z-40 glass rounded-2xl shadow-lg p-3.5 hover:bg-white transition-all hover:scale-105 active:scale-95"
      aria-label="Open menu"
    >
      <MenuIcon />
    </button>
  );
}

// Tab button component
function TabButton({ active, onClick, children, icon, badge }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium 
        rounded-t-xl transition-all relative
        ${
          active
            ? "text-emerald-600 bg-emerald-50"
            : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
        }
      `}
    >
      {icon}
      <span className="hidden sm:inline">{children}</span>
      {badge > 0 && (
        <span
          className={`
          min-w-[20px] h-5 flex items-center justify-center rounded-full text-xs font-bold
          ${active ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-600"}
        `}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

// Icons
function Logo() {
  return (
    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30">
      <svg
        className="w-6 h-6 text-white"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
        />
      </svg>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg
      className="w-6 h-6 text-gray-700"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="w-5 h-5 text-gray-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      className="w-4 h-4"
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

function DownloadIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );
}
