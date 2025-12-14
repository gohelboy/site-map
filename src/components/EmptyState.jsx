import { memo } from "react";

/**
 * Premium empty state when no SVG is uploaded
 */
export const EmptyState = memo(function EmptyState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
      <div className="glass rounded-3xl p-8 sm:p-10 shadow-2xl text-center max-w-md animate-fade-in">
        {/* Logo */}
        <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-emerald-400 to-green-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
            />
          </svg>
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Welcome to <span className="gradient-text">PlotMap</span>
        </h2>

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Upload your site plan SVG to get started. Make sure your plot elements
          are named{" "}
          <code className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-sm font-mono">
            plot-1
          </code>{" "}
          ,{" "}
          <code className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-sm font-mono">
            plot-2
          </code>{" "}
          etc.
        </p>

        {/* Steps */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm">
          <Step number={1} text="Open sidebar" />
          <Arrow />
          <Step number={2} text="Upload SVG" />
          <Arrow />
          <Step number={3} text="Configure plots" />
        </div>
      </div>
    </div>
  );
});

function Step({ number, text }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
        {number}
      </span>
      <span className="text-gray-700 font-medium">{text}</span>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      className="w-4 h-4 text-gray-300 hidden sm:block"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}
