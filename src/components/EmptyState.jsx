import { memo } from "react";

/**
 * Empty state shown when no site data is loaded
 */
export const EmptyState = memo(function EmptyState({ onOpenSidebar }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-md mx-4 pointer-events-auto animate-fade-in">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <DxfIcon className="w-8 h-8 text-emerald-600" />
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Welcome to PlotMap
          </h2>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed">
            Import your AutoCAD DXF file to visualize and manage plots on an
            interactive map.
          </p>

          <button
            onClick={onOpenSidebar}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 btn-press"
          >
            <UploadIcon className="w-5 h-5" />
            Import DXF File
          </button>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3">How it works:</p>
            <div className="flex flex-col gap-2 text-left">
              <Step number={1} text="Get DXF file from AutoCAD designer" />
              <Step number={2} text="Upload and select plot layer" />
              <Step number={3} text="Enter site coordinates from Google Maps" />
              <Step number={4} text="Plots appear on the map!" />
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

function DxfIcon({ className }) {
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
        d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
      />
    </svg>
  );
}

function UploadIcon({ className }) {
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
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
      />
    </svg>
  );
}
