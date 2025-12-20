import { useState, memo } from "react";
import { X, Image as ImageIcon, Check, Loader2, MapPin } from "lucide-react";

/**
 * Modal for uploading and positioning images on the map
 */
export const ImageUploadModal = memo(function ImageUploadModal({
  isOpen,
  onClose,
  onImageUpload,
}) {
  const [step, setStep] = useState(1); // 1: Upload, 2: Position
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageBounds, setImageBounds] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const defaultBounds = {
    sw: { lng: 70.36516881045745, lat: 20.90890052161814 },
    ne: { lng: 70.36592790658264, lat: 20.90980725575567 },
  };
  const [geoBounds, setGeoBounds] = useState(defaultBounds);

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
        setStep(2); // Move to position step
      };
      img.onerror = () => {
        setError("Failed to load image");
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!imageUrl || !imageBounds) return;

    setError(null);
    setLoading(true);

    try {
      onImageUpload({
        url: imageUrl,
        bounds: imageBounds,
        geoBounds: geoBounds,
      });
      handleClose();
    } catch (err) {
      setError("Failed to upload image: " + err.message);
      if (process.env.NODE_ENV === "development") {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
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
      <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-lg mx-3 sm:mx-4 max-h-[95vh] sm:max-h-[90vh] overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-500 to-green-600 px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-lg">
                Upload Site Plan Image
              </h2>
              <p className="text-white/80 text-sm">
                Step {step} of 2: {step === 1 ? "Upload Image" : "Set Position"}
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
            {[1, 2].map((s) => (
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
                <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">
                  Upload Site Plan Image
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Upload your site plan image (PNG, JPG, etc.)
                </p>
              </div>

              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors group">
                <ImageIcon className="w-12 h-12 text-gray-400 group-hover:text-emerald-600 transition-colors mb-3" />
                <span className="text-sm text-gray-500 group-hover:text-emerald-700 transition-colors">
                  {imageUrl ? "Image selected ✓" : "Click to select image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {imageUrl && (
                <div className="mt-4 rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={imageUrl}
                    alt="Site plan preview"
                    className="w-full h-48 object-contain bg-gray-50"
                  />
                </div>
              )}

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs text-blue-700">
                  <strong>Tip:</strong> The image will be displayed on the map.
                  You'll set its position in the next step.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Position */}
          {step === 2 && imageUrl && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">
                Set Image Position
              </h3>
              <p className="text-sm text-gray-600">
                Enter the real-world coordinates of two corners of your site to
                position the image correctly.
              </p>

              {/* Image preview */}
              {imageBounds && (
                <div className="bg-gray-50 rounded-lg p-3 text-xs">
                  <div className="text-gray-500 mb-1">Image Dimensions:</div>
                  <div className="text-gray-700 font-mono">
                    {imageBounds.width} × {imageBounds.height} pixels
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
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4" />
                  Southwest Corner (Bottom-Left)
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
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4" />
                  Northeast Corner (Top-Right)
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
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 sm:py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm sm:text-base font-medium hover:bg-gray-50 transition-colors touch-manipulation"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3 sm:py-2.5 bg-emerald-600 text-white rounded-lg text-sm sm:text-base font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 touch-manipulation"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Upload & Display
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
