import { useState, memo, useEffect, useCallback } from "react";
import {
  X,
  Upload,
  FileText,
  Check,
  Loader2,
  Copy,
  Image as ImageIcon,
} from "lucide-react";
import { previewDxfFile, convertDxfToGeoJSON } from "../utils/dxfParser";

/**
 * Modal for uploading and georeferencing DXF files
 */
export const DxfUploadModal = memo(function DxfUploadModal({
  isOpen,
  onClose,
  onConvert,
  imageData,
}) {
  const [step, setStep] = useState(1); // 1: Upload, 2: Configure, 3: Georeference
  const [dxfContent, setDxfContent] = useState(null);
  const [dxfPreview, setDxfPreview] = useState(null);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Default geo bounds
  const defaultBounds = {
    sw: { lng: 70.3653, lat: 20.9089 }, // Southwest corner
    ne: { lng: 70.3658, lat: 20.9098 }, // Northeast corner
  };

  // Geo bounds for georeferencing - initialize with image bounds if available
  const [geoBounds, setGeoBounds] = useState(defaultBounds);

  // Auto-sync with image bounds when modal opens or step changes to 3
  useEffect(() => {
    if (isOpen && imageData?.geoBounds) {
      if (step === 3) {
        // Auto-fill with image bounds when entering step 3
        setGeoBounds(imageData.geoBounds);
      }
    }
  }, [isOpen, imageData, step]);

  const handleDxfUpload = useCallback((e) => {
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
        if (process.env.NODE_ENV === "development") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleClose = useCallback(() => {
    setStep(1);
    setDxfContent(null);
    setDxfPreview(null);
    setSelectedLayer(null);
    setError(null);
    setGeoBounds(imageData?.geoBounds || defaultBounds);
    onClose();
  }, [imageData, onClose]);

  const handleConvert = useCallback(() => {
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

      // Return GeoJSON data and geoBounds for coordinate adjustment
      onConvert({
        geojson: result.geojson,
        geoBounds: geoBounds,
      });
      handleClose();
    } catch (err) {
      setError("Failed to convert DXF: " + err.message);
      if (process.env.NODE_ENV === "development") {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }, [dxfContent, selectedLayer, geoBounds, onConvert, handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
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
              <X className="w-5 h-5 text-white" />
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
                <Upload className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">
                  Upload AutoCAD DXF File
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Upload your DXF file to import site plan plots
                </p>
              </div>

              {/* DXF Upload */}
              <div>
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors group">
                  <FileText className="w-12 h-12 text-gray-400 group-hover:text-emerald-600 transition-colors mb-3" />
                  <span className="text-sm text-gray-500 group-hover:text-emerald-700 transition-colors">
                    {dxfContent
                      ? "DXF file selected ✓"
                      : "Click to select DXF file"}
                  </span>
                  <input
                    type="file"
                    accept=".dxf"
                    onChange={handleDxfUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                <p className="text-xs text-emerald-700">
                  <strong>Tip:</strong> Upload your site plan image separately
                  using the "Upload Site Plan Image" button to display it as
                  background.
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

              {/* Use Image Bounds Button - Show if image is loaded */}
              {imageData?.geoBounds && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <ImageIcon className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-900 mb-1">
                        Align with Image
                      </p>
                      <p className="text-xs text-blue-700 mb-3">
                        Use the same coordinates as your uploaded image to
                        ensure DXF plots align exactly with your manually traced
                        plots.
                      </p>
                      <button
                        onClick={() => setGeoBounds(imageData.geoBounds)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        Use Image Coordinates
                      </button>
                    </div>
                  </div>
                </div>
              )}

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
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Converting...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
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
