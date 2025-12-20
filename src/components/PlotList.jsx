import { useState, memo } from "react";
import { ChevronDown, Inbox } from "lucide-react";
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
      <Inbox className="w-12 h-12 mx-auto text-gray-300 mb-3" />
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
        <ChevronDown
          className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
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
