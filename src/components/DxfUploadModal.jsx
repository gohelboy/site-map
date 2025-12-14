import { useState, memo } from "react";
import { previewDxfFile, convertDxfToGeoJSON } from "../utils/dxfParser";

/**
 * Modal for uploading and georeferencing DXF files
 */
export const DxfUploadModal = memo(function DxfUploadModal({
  isOpen,
  onClose,
  onConvert,
}) {
  const [step, setStep] = useState(1); // 1: Upload, 2: Configure, 3: Georeference
  const [dxfContent, setDxfContent] = useState(null);
  const [dxfPreview, setDxfPreview] = useState(null);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Geo bounds for georeferencing
  const [geoBounds, setGeoBounds] = useState({
    sw: { lng: 70.3653, lat: 20.9089 }, // Southwest corner
    ne: { lng: 70.3658, lat: 20.9098 }, // Northeast corner
  });

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setLoading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result;
        setDxfContent(content);

        // Preview the DXF file
        const preview = previewDxfFile(content);
        setDxfPreview(preview);
        setSelectedLayer(null);
        setStep(2);
      } catch (err) {
        setError("Failed to parse DXF file. Please check the file format.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleConvert = () => {
    if (!dxfContent) return;

    setError(null);
    setLoading(true);

    try {
      const result = convertDxfToGeoJSON(dxfContent, selectedLayer, geoBounds);

      if (result.geojson.features.length === 0) {
        setError(
          "No closed polylines found. Make sure your DXF has closed shapes for plots."
        );
        setLoading(false);
        return;
      }

      onConvert(result.geojson);
      handleClose();
    } catch (err) {
      setError("Failed to convert DXF: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setDxfContent(null);
    setDxfPreview(null);
    setSelectedLayer(null);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-500 to-green-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-lg">Import DXF File</h2>
              <p className="text-white/80 text-sm">
                Step {step} of 3:{" "}
                {step === 1
                  ? "Upload"
                  : step === 2
                  ? "Configure"
                  : "Georeference"}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-white/20 transition-colors"
            >
              <CloseIcon className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="flex gap-2 mt-3">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  s <= step ? "bg-white" : "bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-center">
                <UploadIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">
                  Upload AutoCAD DXF File
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Export your site plan from AutoCAD as DXF format
                </p>
              </div>

              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors group">
                <UploadIcon className="w-8 h-8 text-gray-400 group-hover:text-emerald-600 transition-colors mb-2" />
                <span className="text-sm text-gray-500 group-hover:text-emerald-700 transition-colors">
                  Click to select DXF file
                </span>
                <input
                  type="file"
                  accept=".dxf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs text-blue-700">
                  <strong>Tip:</strong> Ask your AutoCAD designer to put each
                  plot on a separate layer, or draw plots as closed polylines.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Configure */}
          {step === 2 && dxfPreview && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">DXF File Info</h3>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Total Entities"
                  value={dxfPreview.totalEntities}
                />
                <StatCard
                  label="Closed Shapes"
                  value={dxfPreview.closedPolylineCount}
                />
              </div>

              {/* DXF Bounds */}
              {dxfPreview.bounds && (
                <div className="bg-gray-50 rounded-lg p-3 text-xs font-mono">
                  <div className="text-gray-500 mb-1">Drawing Bounds:</div>
                  <div className="text-gray-700">
                    X: {dxfPreview.bounds.minX.toFixed(1)} →{" "}
                    {dxfPreview.bounds.maxX.toFixed(1)}
                  </div>
                  <div className="text-gray-700">
                    Y: {dxfPreview.bounds.minY.toFixed(1)} →{" "}
                    {dxfPreview.bounds.maxY.toFixed(1)}
                  </div>
                </div>
              )}

              {/* Layer Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Layer (optional)
                </label>
                <select
                  value={selectedLayer || ""}
                  onChange={(e) => setSelectedLayer(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All layers (closed polylines only)</option>
                  {dxfPreview.layers.map((layer) => (
                    <option key={layer} value={layer}>
                      {layer} ({dxfPreview.entityCounts[layer] || 0} entities)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select a specific layer or import all closed shapes
                </p>
              </div>

              <button
                onClick={() => setStep(3)}
                className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
              >
                Next: Set Coordinates
              </button>
            </div>
          )}

          {/* Step 3: Georeference */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">
                Set Geographic Coordinates
              </h3>
              <p className="text-sm text-gray-600">
                Enter the real-world coordinates of two corners of your site.
                Get these from Google Maps.
              </p>

              {/* How to get coordinates */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800">
                  <strong>How to get coordinates:</strong>
                  <br />
                  1. Open Google Maps
                  <br />
                  2. Right-click on a corner of your site
                  <br />
                  3. Click the coordinates to copy them
                  <br />
                  4. Paste here (format: lat, lng)
                </p>
              </div>

              {/* Southwest Corner */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📍 Southwest Corner (Bottom-Left)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      value={geoBounds.sw.lat}
                      onChange={(e) =>
                        setGeoBounds({
                          ...geoBounds,
                          sw: {
                            ...geoBounds.sw,
                            lat: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="20.9089"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      value={geoBounds.sw.lng}
                      onChange={(e) =>
                        setGeoBounds({
                          ...geoBounds,
                          sw: {
                            ...geoBounds.sw,
                            lng: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="70.3653"
                    />
                  </div>
                </div>
              </div>

              {/* Northeast Corner */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📍 Northeast Corner (Top-Right)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      value={geoBounds.ne.lat}
                      onChange={(e) =>
                        setGeoBounds({
                          ...geoBounds,
                          ne: {
                            ...geoBounds.ne,
                            lat: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="20.9098"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      value={geoBounds.ne.lng}
                      onChange={(e) =>
                        setGeoBounds({
                          ...geoBounds,
                          ne: {
                            ...geoBounds.ne,
                            lng: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="70.3658"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleConvert}
                  disabled={loading}
                  className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner />
                      Converting...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      Convert & Import
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// Helper Components
function StatCard({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 text-center">
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin w-4 h-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

// Icons
function CloseIcon({ className }) {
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
        d="M6 18L18 6M6 6l12 12"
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

function CheckIcon({ className }) {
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
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
