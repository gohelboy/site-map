/**
 * Empty state shown when no SVG is uploaded
 */
export function EmptyState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl text-center max-w-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-16 h-16 mx-auto text-gray-300 mb-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
          />
        </svg>
        <h3 className="text-lg font-bold text-gray-900 mb-2">
          Upload Your Site Plan
        </h3>
        <p className="text-sm text-gray-600">
          Open the sidebar and upload an SVG file with plots named{" "}
          <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">
            plot-1
          </code>
          ,{" "}
          <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">
            plot-2
          </code>
          , etc.
        </p>
      </div>
    </div>
  );
}
