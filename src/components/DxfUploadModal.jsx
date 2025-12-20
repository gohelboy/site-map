import { useState, memo } from "react";
import {
  X,
  Upload,
  FileText,
  Image as ImageIcon,
  Check,
  Loader2,
} from "lucide-react";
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

  // Image upload state
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageBounds, setImageBounds] = useState(null);

  // Geo bounds for georeferencing
  const [geoBounds, setGeoBounds] = useState({
    sw: { lng: 70.3653, lat: 20.9089 }, // Southwest corner
    ne: { lng: 70.3658, lat: 20.9098 }, // Northeast corner
  });

  const handleDxfUpload = (e) => {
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

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, etc.)");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result;
      setImageUrl(url);
      setImageFile(file);

      // Load image to get dimensions
      const img = new Image();
      img.onload = () => {
        setImageBounds({
          width: img.width,
          height: img.height,
        });
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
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

      // Include image data if uploaded
      const convertData = {
        geojson: result.geojson,
        imageUrl: imageUrl,
        imageBounds: imageBounds,
        geoBounds: geoBounds,
      };

      onConvert(convertData);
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
    setImageFile(null);
    setImageUrl(null);
    setImageBounds(null);
    setError(null);
    onClose();
  };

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
                  Upload Site Plan Files
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Upload your DXF file and optionally a site plan image
                </p>
              </div>

              {/* DXF Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AutoCAD DXF File (Required)
                </label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors group">
                  <FileText className="w-8 h-8 text-gray-400 group-hover:text-emerald-600 transition-colors mb-2" />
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

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Plan Image (Optional)
                </label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors group">
                  <ImageIcon className="w-8 h-8 text-gray-400 group-hover:text-blue-600 transition-colors mb-2" />
                  <span className="text-sm text-gray-500 group-hover:text-blue-700 transition-colors">
                    {imageUrl
                      ? "Image selected ✓"
                      : "Click to select image (PNG, JPG)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {imageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={imageUrl}
                      alt="Site plan preview"
                      className="w-full h-32 object-contain bg-gray-50"
                    />
                  </div>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs text-blue-700">
                  <strong>Tip:</strong> The image will be displayed as
                  background, and plots from DXF will overlay on top.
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
