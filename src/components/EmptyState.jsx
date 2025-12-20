import { memo } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";

/**
 * Empty state shown when no site data is loaded
 */
export const EmptyState = memo(function EmptyState({ onOpenSidebar }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-md mx-4 pointer-events-auto animate-fade-in">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-emerald-600" />
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Welcome to PlotMap
          </h2>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed">
            Import your site plan from AutoCAD DXF or upload an image to
            visualize and manage plots on an interactive map.
          </p>

          <button
            onClick={onOpenSidebar}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 btn-press"
          >
            <Upload className="w-5 h-5" />
            Import Site Plan
          </button>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3">How it works:</p>
            <div className="flex flex-col gap-2 text-left">
              <Step
                number={1}
                text="Upload DXF file from AutoCAD or upload an image"
              />
              <Step
                number={2}
                text="Select layer (DXF) or set coordinates (Image)"
              />
              <Step number={3} text="Plots/image appear on the map!" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

function Step({ number, text }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-600">
      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px]">
        {number}
      </span>
      {text}
    </div>
  );
}
