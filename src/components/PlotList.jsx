import { useState } from "react";
import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * List of plots with editors
 */
export function PlotList({ plots, onPlotUpdate, svgContent, svgViewBox }) {
  if (plots.length === 0) {
    return <EmptyPlotState />;
  }

  return (
    <div className="space-y-3">
      {plots.map((plot) => (
        <PlotEditor
          key={plot.id}
          plot={plot}
          onChange={(field, value) => onPlotUpdate(plot.id, { [field]: value })}
          svgContent={svgContent}
          svgViewBox={svgViewBox}
        />
      ))}
    </div>
  );
}

function EmptyPlotState() {
  return (
    <div className="text-center py-8 text-gray-500">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-12 h-12 mx-auto text-gray-300 mb-3"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
        />
      </svg>
      <p className="text-sm">No plots detected</p>
      <p className="text-xs mt-1">
        Upload an SVG with elements named plot-1, plot-2, etc.
      </p>
    </div>
  );
}

function PlotEditor({ plot, onChange, svgContent, svgViewBox }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;

  const plotViewBox = getPlotPreviewViewBox(plot.svgRect);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isAvailable ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span className="font-medium text-sm">{plot.title}</span>
        </div>
        <ChevronIcon expanded={isExpanded} />
      </button>

      {isExpanded && (
        <div className="p-3 pt-0 space-y-3 border-t border-gray-100">
          {/* Plot Preview */}
          {svgContent && plotViewBox && (
            <PlotPreview
              plot={plot}
              svgContent={svgContent}
              plotViewBox={plotViewBox}
              isAvailable={isAvailable}
            />
          )}

          {/* Form Fields */}
          <FormField label="Title">
            <input
              type="text"
              value={plot.title}
              onChange={(e) => onChange("title", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </FormField>

          <FormField label="Status">
            <select
              value={plot.status}
              onChange={(e) => onChange("status", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={PLOT_STATUS.AVAILABLE}>Available</option>
              <option value={PLOT_STATUS.SOLD}>Sold</option>
              <option value={PLOT_STATUS.RESERVED}>Reserved</option>
            </select>
          </FormField>

          <div className="grid grid-cols-2 gap-2">
            <FormField label="Price">
              <input
                type="text"
                value={plot.price}
                onChange={(e) => onChange("price", e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </FormField>
            <FormField label="Size">
              <input
                type="text"
                value={plot.size}
                onChange={(e) => onChange("size", e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </FormField>
          </div>

          <FormField label="Description">
            <textarea
              value={plot.description}
              onChange={(e) => onChange("description", e.target.value)}
              rows={2}
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </FormField>
        </div>
      )}
    </div>
  );
}

function PlotPreview({ plot, svgContent, plotViewBox, isAvailable }) {
  const fillColor = isAvailable ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)";
  const strokeColor = isAvailable ? "#22c55e" : "#ef4444";

  return (
    <div>
      <label className="block text-[10px] text-gray-400 mb-1">Preview</label>
      <div className="bg-gray-100 rounded-lg p-2 flex items-center justify-center">
        <svg
          viewBox={plotViewBox}
          className="w-full h-24"
          style={{ maxWidth: "200px" }}
        >
          <style>{`
            #${CSS.escape(plot.svgId)} {
              fill: ${fillColor};
              stroke: ${strokeColor};
              stroke-width: 2px;
              vector-effect: non-scaling-stroke;
            }
            [id^="plot-"]:not(#${CSS.escape(plot.svgId)}) {
              fill: rgba(0,0,0,0.05);
              stroke: rgba(0,0,0,0.1);
              stroke-width: 1px;
              vector-effect: non-scaling-stroke;
            }
            #background, [id="background"] {
              fill: #e5e7eb;
            }
          `}</style>
          <g dangerouslySetInnerHTML={{ __html: svgContent }} />
        </svg>
      </div>
      {plot.svgRect && (
        <p className="text-[10px] text-gray-400 mt-1 text-center">
          {Math.round(plot.svgRect.width)} × {Math.round(plot.svgRect.height)}{" "}
          px
        </p>
      )}
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-[10px] text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 8.25l-7.5 7.5-7.5-7.5"
      />
    </svg>
  );
}

function getPlotPreviewViewBox(svgRect) {
  if (!svgRect) return null;
  const { x, y, width, height } = svgRect;
  const padding = Math.max(width, height) * 0.2;
  return `${x - padding} ${y - padding} ${width + padding * 2} ${
    height + padding * 2
  }`;
}
