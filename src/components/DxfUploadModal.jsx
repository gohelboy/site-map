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
  const [borderLayer, setBorderLayer] = useState(null); // Layer for border/georeferencing
  const [plotsLayer, setPlotsLayer] = useState(null); // Layer for plots
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const defaultBounds = {
    sw: { lng: 70.36516881045745, lat: 20.90890052161814 },
    ne: { lng: 70.36592790658264, lat: 20.90980725575567 },
  };
  const [geoBounds, setGeoBounds] = useState(defaultBounds);

  // Auto-sync with image bounds
  useEffect(() => {
    if (step === 3 && imageData?.geoBounds) {
      setGeoBounds(imageData.geoBounds);
    }
  }, [step, imageData]);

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
        setBorderLayer(null);
        setPlotsLayer(null);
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
    setBorderLayer(null);
    setPlotsLayer(null);
    setError(null);
    setGeoBounds(imageData?.geoBounds || defaultBounds);
    onClose();
  }, [imageData, onClose]);

  const handleConvert = useCallback(() => {
    if (!dxfContent) return;

    if (!plotsLayer) {
      setError("Please select a plots layer");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const result = convertDxfToGeoJSON(
        dxfContent,
        plotsLayer,
        geoBounds,
        borderLayer
      );

      if (result.geojson.features.length === 0) {
        setError(
          "No closed polylines found in the selected plots layer. Make sure your DXF has closed shapes for plots."
        );
        setLoading(false);
        return;
      }

      // Return GeoJSON data, borderGeoJSON, geoBounds, and source data for export
      onConvert({
        geojson: result.geojson,
        borderGeoJSON: result.borderGeoJSON || null,
        geoBounds: geoBounds,
        dxfContent: dxfContent, // Include DXF content for export
        borderLayer: borderLayer,
        plotsLayer: plotsLayer,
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
  }, [dxfContent, plotsLayer, borderLayer, geoBounds, onConvert, handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white/98 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-2xl mx-3 sm:mx-4 max-h-[95vh] sm:max-h-[90vh] overflow-hidden animate-scale-in border border-gray-100/50">
        {/* Premium Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 px-4 sm:px-8 py-4 sm:py-6 relative overflow-hidden">
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
                backgroundSize: "24px 24px",
              }}
            />
          </div>

          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-white font-bold text-lg sm:text-2xl mb-1 truncate">
                Import DXF File
              </h2>
              <p className="text-white/90 text-xs sm:text-sm font-medium">
                Step {step} of 3:{" "}
                <span className="font-semibold">
                  {step === 1
                    ? "Upload"
                    : step === 2
                    ? "Configure"
                    : "Georeference"}
                </span>
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 sm:p-2.5 rounded-xl hover:bg-white/20 transition-all hover:scale-110 active:scale-95 group shrink-0 touch-manipulation"
            >
              <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
            </button>
          </div>

          {/* Premium Progress bar */}
          <div className="flex gap-2 mt-5">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex-1 relative">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    s <= step
                      ? "bg-white shadow-lg shadow-white/50"
                      : "bg-white/30"
                  }`}
                />
                {s <= step && (
                  <div className="absolute inset-0 bg-white rounded-full animate-pulse opacity-50" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Premium Content */}
        <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[60vh] bg-gradient-to-b from-white to-gray-50/30">
          {error && (
            <div className="mb-5 p-4 bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-xl text-red-700 text-sm font-medium shadow-sm animate-fade-in">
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

              {/* Border Layer Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Border Layer (for alignment){" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={borderLayer || ""}
                  onChange={(e) => setBorderLayer(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">Select border layer...</option>
                  {dxfPreview.layers.map((layer) => (
                    <option key={layer} value={layer}>
                      {layer} ({dxfPreview.entityCounts[layer] || 0} entities)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select the layer containing the site border/outline. This will
                  be used to align with your image.
                </p>
              </div>

              {/* Plots Layer Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Plots Layer <span className="text-red-500">*</span>
                </label>
                <select
                  value={plotsLayer || ""}
                  onChange={(e) => setPlotsLayer(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">Select plots layer...</option>
                  {dxfPreview.layers.map((layer) => (
                    <option key={layer} value={layer}>
                      {layer} ({dxfPreview.entityCounts[layer] || 0} entities)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select the layer containing individual plot polygons. This
                  layer will be converted to interactive plots.
                </p>
              </div>

              <button
                onClick={() => setStep(3)}
                disabled={!borderLayer || !plotsLayer}
                className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Set Coordinates
              </button>
              {(!borderLayer || !plotsLayer) && (
                <p className="text-xs text-red-600 text-center">
                  Please select both border and plots layers to continue
                </p>
              )}
            </div>
          )}

          {/* Step 3: Georeference */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">
                Set Geographic Coordinates
              </h3>
              {borderLayer && imageData?.geoBounds ? (
                <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3">
                  <strong>Auto-alignment active:</strong> Coordinates are
                  automatically set from your image. You can manually adjust
                  them below if needed.
                </p>
              ) : (
                <p className="text-sm text-gray-600">
                  Enter the real-world coordinates of two corners of your site.
                  Get these from Google Maps.
                </p>
              )}

              {/* Auto-alignment info */}
              {borderLayer && imageData?.geoBounds ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-900 mb-1">
                        Auto-Alignment Enabled
                      </p>
                      <p className="text-xs text-green-700">
                        The border layer "{borderLayer}" will be automatically
                        aligned with your image coordinates. The plots from "
                        {plotsLayer || "selected layer"}" will be positioned
                        accordingly.
                      </p>
                    </div>
                  </div>
                </div>
              ) : imageData?.geoBounds ? (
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
              ) : null}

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
