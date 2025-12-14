import { memo, useState, useCallback } from "react";
import { PLOT_STATUS, STATUS_COLORS } from "../constants/mapConstants";

/**
 * Premium plot list with editors
 */
export const PlotList = memo(function PlotList({
  plots,
  onPlotUpdate,
  svgContent,
  svgViewBox,
}) {
  if (plots.length === 0) {
    return <EmptyPlotState />;
  }

  return (
    <div className="space-y-3 animate-fade-in">
      {plots.map((plot, index) => (
        <PlotEditor
          key={plot.id}
          plot={plot}
          index={index}
          onChange={(field, value) => onPlotUpdate(plot.id, { [field]: value })}
          svgContent={svgContent}
          svgViewBox={svgViewBox}
        />
      ))}
    </div>
  );
});

function EmptyPlotState() {
  return (
    <div className="text-center py-12 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
        <svg
          className="w-8 h-8 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 mb-1">
        No plots detected
      </h3>
      <p className="text-xs text-gray-500 max-w-[200px] mx-auto">
        Upload an SVG file with elements named plot-1, plot-2, etc.
      </p>
    </div>
  );
}

const PlotEditor = memo(function PlotEditor({
  plot,
  index,
  onChange,
  svgContent,
  svgViewBox,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const colors = STATUS_COLORS[plot.status] || STATUS_COLORS.AVAILABLE;
  const isAvailable = plot.status === PLOT_STATUS.AVAILABLE;

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const plotViewBox = getPlotPreviewViewBox(plot.svgRect);

  return (
    <div
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <button
        onClick={handleToggle}
        className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors"
      >
        {/* Status indicator */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${colors.stroke}15` }}
        >
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: colors.stroke }}
          />
        </div>

        {/* Plot info */}
        <div className="flex-1 text-left">
          <h4 className="text-sm font-semibold text-gray-900">{plot.title}</h4>
          <p className="text-xs text-gray-500">{plot.price}</p>
        </div>

        {/* Status badge */}
        <span
          className="px-2.5 py-1 rounded-lg text-xs font-semibold"
          style={{
            backgroundColor: `${colors.stroke}15`,
            color: colors.stroke,
          }}
        >
          {plot.status}
        </span>

        {/* Chevron */}
        <ChevronIcon expanded={isExpanded} />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4 animate-fade-in">
          {/* Plot Preview */}
          {svgContent && plotViewBox && (
            <div className="bg-gray-50 rounded-xl p-3">
              <label className="block text-xs font-medium text-gray-500 mb-2">
                Preview
              </label>
              <div className="flex items-center justify-center">
                <svg
                  viewBox={plotViewBox}
                  className="w-full h-28 max-w-[220px]"
                >
                  <style>{`
                    #${CSS.escape(plot.svgId)} {
                      fill: ${
                        isAvailable
                          ? "rgba(34,197,94,0.25)"
                          : "rgba(239,68,68,0.25)"
                      };
                      stroke: ${isAvailable ? "#22c55e" : "#ef4444"};
                      stroke-width: 2px;
                      vector-effect: non-scaling-stroke;
                    }
                    [id^="plot-"]:not(#${CSS.escape(plot.svgId)}) {
                      fill: rgba(0,0,0,0.03);
                      stroke: rgba(0,0,0,0.08);
                      stroke-width: 1px;
                      vector-effect: non-scaling-stroke;
                    }
                    #background, [id="background"] {
                      fill: #f3f4f6;
                    }
                  `}</style>
                  <g dangerouslySetInnerHTML={{ __html: svgContent }} />
                </svg>
              </div>
              {plot.svgRect && (
                <p className="text-[10px] text-gray-400 text-center mt-2 font-mono">
                  {Math.round(plot.svgRect.width)} ×{" "}
                  {Math.round(plot.svgRect.height)} px
                </p>
              )}
            </div>
          )}

          {/* Form Fields */}
          <div className="space-y-3">
            <FormField label="Title" icon={<TagIcon />}>
              <input
                type="text"
                value={plot.title}
                onChange={(e) => onChange("title", e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
              />
            </FormField>

            <FormField label="Status" icon={<StatusIcon />}>
              <select
                value={plot.status}
                onChange={(e) => onChange("status", e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all appearance-none"
              >
                <option value={PLOT_STATUS.AVAILABLE}>✓ Available</option>
                <option value={PLOT_STATUS.SOLD}>✗ Sold</option>
                <option value={PLOT_STATUS.RESERVED}>◐ Reserved</option>
              </select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Price" icon={<CurrencyIcon />}>
                <input
                  type="text"
                  value={plot.price}
                  onChange={(e) => onChange("price", e.target.value)}
                  placeholder="₹00,00,000"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
                />
              </FormField>
              <FormField label="Size" icon={<RulerIcon />}>
                <input
                  type="text"
                  value={plot.size}
                  onChange={(e) => onChange("size", e.target.value)}
                  placeholder="0,000 sqft"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
                />
              </FormField>
            </div>

            <FormField label="Description" icon={<TextIcon />}>
              <textarea
                value={plot.description}
                onChange={(e) => onChange("description", e.target.value)}
                placeholder="Add details about this plot..."
                rows={2}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all resize-none"
              />
            </FormField>
          </div>
        </div>
      )}
    </div>
  );
});

function FormField({ label, icon, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
        expanded ? "rotate-180" : ""
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// Mini icons for form fields
function TagIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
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

function StatusIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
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

function CurrencyIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function RulerIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
      />
    </svg>
  );
}

function TextIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h7"
      />
    </svg>
  );
}

function getPlotPreviewViewBox(svgRect) {
  if (!svgRect) return null;
  const { x, y, width, height } = svgRect;
  const padding = Math.max(width, height) * 0.25;
  return `${x - padding} ${y - padding} ${width + padding * 2} ${
    height + padding * 2
  }`;
}
