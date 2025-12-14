import { useState, memo } from "react";
import { PLOT_STATUS } from "../constants/mapConstants";

/**
 * List of plots with inline editors
 */
export const PlotList = memo(function PlotList({ plots, onPlotUpdate }) {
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
        />
      ))}
    </div>
  );
});

function EmptyPlotState() {
  return (
    <div className="text-center py-8 text-gray-500">
      <EmptyIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
      <p className="text-sm font-medium">No plots loaded</p>
      <p className="text-xs mt-1">
        Upload a GeoJSON file with plot features to get started
      </p>
    </div>
  );
}

function PlotEditor({ plot, onChange }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;
  const isSold = plot.status === PLOT_STATUS.SOLD;

  const statusColor = isAvailable
    ? "bg-emerald-500"
    : isSold
    ? "bg-red-500"
    : "bg-amber-500";

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors btn-press"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${statusColor}`} />
          <span className="font-medium text-sm text-gray-800 truncate">
            {plot.title}
          </span>
        </div>
        <ChevronIcon
          expanded={isExpanded}
          className="w-4 h-4 text-gray-500 shrink-0"
        />
      </button>

      {isExpanded && (
        <div className="p-3 pt-0 space-y-3 border-t border-gray-100">
          {/* Form Fields */}
          <FormField label="Title">
            <input
              type="text"
              value={plot.title || ""}
              onChange={(e) => onChange("title", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            />
          </FormField>

          <FormField label="Status">
            <select
              value={plot.status || PLOT_STATUS.AVAILABLE}
              onChange={(e) => onChange("status", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white"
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
                value={plot.price || ""}
                onChange={(e) => onChange("price", e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />
            </FormField>
            <FormField label="Size">
              <input
                type="text"
                value={plot.size || ""}
                onChange={(e) => onChange("size", e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />
            </FormField>
          </div>

          <FormField label="Description">
            <textarea
              value={plot.description || ""}
              onChange={(e) => onChange("description", e.target.value)}
              rows={2}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors resize-none"
            />
          </FormField>

          {/* Plot ID (read-only) */}
          <div className="pt-2 border-t border-gray-100">
            <span className="text-[10px] text-gray-400 font-mono">
              ID: {plot.id}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-[10px] text-gray-500 uppercase mb-1 font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

function ChevronIcon({ expanded, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} transition-transform duration-200 ${
        expanded ? "rotate-180" : ""
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

function EmptyIcon({ className }) {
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
        strokeWidth={1.5}
        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      />
    </svg>
  );
}
