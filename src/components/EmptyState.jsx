import { memo } from "react";
import { Image as ImageIcon, Upload, Sparkles, ArrowRight } from "lucide-react";

/**
 * Premium Empty State with enhanced design
 */
export const EmptyState = memo(function EmptyState({ onOpenSidebar }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 max-w-lg mx-4 pointer-events-auto animate-fade-in border border-gray-100/50">
        <div className="text-center">
          {/* Premium Icon */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 rounded-3xl blur-xl opacity-30 animate-pulse" />
            <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/30">
              <ImageIcon className="w-10 h-10 text-white" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Sparkles className="w-6 h-6 text-emerald-400 animate-pulse" />
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Welcome to PlotMap
          </h2>
          <p className="text-gray-600 mb-8 text-sm leading-relaxed max-w-sm mx-auto">
            Transform your site plans into interactive maps. Import from AutoCAD
            DXF or upload images to visualize and manage plots with precision.
          </p>

          <button
            onClick={onOpenSidebar}
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-emerald-700 hover:to-green-700 transition-all shadow-xl shadow-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-500/40 hover:scale-105 active:scale-95 btn-press group"
          >
            <Upload className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
            Get Started
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="mt-10 pt-8 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
              How it works
            </p>
            <div className="flex flex-col gap-3 text-left max-w-xs mx-auto">
              <Step
                number={1}
                text="Upload DXF file from AutoCAD or upload an image"
              />
              <Step
                number={2}
                text="Select layer (DXF) or set coordinates (Image)"
              />
              <Step
                number={3}
                text="Plots/image appear on the map instantly!"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

function Step({ number, text }) {
  return (
    <div className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm text-gray-700 group">
      <div className="relative shrink-0">
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-700 font-bold flex items-center justify-center text-[10px] sm:text-xs shadow-sm group-hover:scale-110 transition-transform">
          {number}
        </div>
      </div>
      <span className="pt-0.5 leading-relaxed">{text}</span>
    </div>
  );
}
