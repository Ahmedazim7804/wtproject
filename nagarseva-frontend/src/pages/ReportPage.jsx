import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import { api } from "../lib/api";

const categories = [
  ["pothole", "🕳️", "Pothole"],
  ["streetlight", "💡", "Streetlight"],
  ["garbage", "🗑️", "Garbage"],
  ["water", "💧", "Water"],
  ["tree", "🌳", "Fallen Tree"],
  ["road", "🚧", "Road"],
  ["nowater", "🚰", "No Water"],
  ["other", "📢", "Other"],
];

export default function ReportPage() {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Delhi");
  const [urgency, setUrgency] = useState("normal");
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const logGeoDebug = (label, details = {}) => {
    const payload = {
      label,
      timestamp: new Date().toISOString(),
      isSecureContext: window.isSecureContext,
      origin: window.location.origin,
      userAgent: navigator.userAgent,
      ...details,
    };
    console.info("[NagarSeva][Geo]", payload);
  };

  const mapGeoError = (geoError) => {
    const codeMap = {
      1: "Permission denied by browser/user.",
      2: "Position unavailable (network/GPS issue).",
      3: "Location request timed out.",
    };
    return codeMap[geoError?.code] || "Unknown geolocation error.";
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported on this device");
      logGeoDebug("geolocation-not-supported");
      return;
    }
    logGeoDebug("capture-start");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        logGeoDebug("capture-success", {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setError("");
        setLocating(false);
      },
      async (geoError) => {
        let permissionState = "unknown";
        try {
          if (navigator.permissions?.query) {
            const result = await navigator.permissions.query({
              name: "geolocation",
            });
            permissionState = result.state;
          }
        } catch {
          permissionState = "unavailable";
        }
        logGeoDebug("capture-failure", {
          code: geoError?.code,
          message: geoError?.message,
          mappedReason: mapGeoError(geoError),
          permissionState,
        });
        setError(
          `Unable to capture location (${mapGeoError(geoError)}). You can still submit without it.`,
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handleSubmit = async () => {
    if (!photo) return setError("Please upload a photo");
    if (!selectedCategory) return setError("Please select a category");
    if (!title.trim()) return setError("Please enter a title");
    if (!description.trim()) return setError("Please enter a description");
    if (!area.trim()) return setError("Please enter your area");

    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("photo", photo);
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("category", selectedCategory);
      formData.append("urgency", urgency);
      formData.append("area", area.trim());
      formData.append("city", city);
      if (location.lat != null && location.lng != null) {
        formData.append("lat", location.lat);
        formData.append("lng", location.lng);
      }

      const issue = await api.createIssue(formData);
      setSuccess("✅ Issue reported successfully! Redirecting...");
      setTimeout(() => navigate(`/issue/${issue._id}`), 1200);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="report" />

        <main className="flex-1 p-6 md:p-8">
          <h1 className="ns-page-title">Report an Issue</h1>
          <p className="ns-page-sub mt-1 mb-5">
            Fill in the details below. Photo is mandatory.
          </p>

          {error ? (
            <div className="mb-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="mb-4 rounded-lg bg-emerald-100 px-3 py-2 text-sm text-emerald-800">
              {success}
            </div>
          ) : null}

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="ns-card xl:col-span-2">
              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold">
                  📸 Photo{" "}
                  <span className="text-xs text-red-600">
                    Required
                  </span>
                </label>
                <div className="rounded-xl border-2 border-dashed border-ns-border px-4 py-6 text-sm text-ns-textMuted">
                  <input
                    className="ns-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold">Category</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {categories.map(([value, emoji, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSelectedCategory(value)}
                      className={`rounded-lg border px-2 py-3 text-center transition ${selectedCategory === value ? "border-ns-orange bg-ns-orangeLight" : "border-ns-border bg-white hover:border-ns-orange/40"}`}
                    >
                      <div className="text-xl">{emoji}</div>
                      <div className="mt-1 text-xs font-medium">{label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold">Title</label>
                <input
                  className="ns-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  type="text"
                  placeholder="e.g. Large pothole near metro gate"
                />
              </div>
              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold">Description</label>
                <textarea
                  className="ns-input min-h-24"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue..."
                ></textarea>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Area / Locality</label>
                  <input
                    className="ns-input"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    type="text"
                    placeholder="e.g. Laxmi Nagar"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">City</label>
                  <select
                    className="ns-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    <option>Delhi</option>
                    <option>Mumbai</option>
                    <option>Bangalore</option>
                    <option>Noida</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold">Urgency</label>
                <select
                  className="ns-input"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">🚨 Urgent — Safety Risk</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold">
                  Location (Recommended for map)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={captureLocation}
                    className="ns-btn-outline px-3 py-1.5 text-xs"
                    disabled={locating || loading}
                  >
                    {locating ? "Capturing..." : "Use Current Location"}
                  </button>
                  <span className="text-xs text-ns-textMuted">
                    {location.lat != null && location.lng != null
                      ? `Captured (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`
                      : "Not captured"}
                  </span>
                </div>
              </div>

              <div className="mt-2 flex justify-end">
                <button
                  onClick={handleSubmit}
                  className="ns-btn-primary"
                  disabled={loading}
                >
                  {loading ? "Please wait..." : "Submit Report →"}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-ns-orangeMid bg-ns-orangeLight p-5">
                <h3 className="mb-3 text-sm font-semibold text-amber-900">
                  💡 Tips
                </h3>
                <div className="space-y-2 text-sm text-amber-900/90">
                  <div>✅ Clear photo showing the issue</div>
                  <div>✅ Mention exact location landmark</div>
                  <div>✅ Describe safety impact if any</div>
                  <div>✅ Be honest, false reports hurt trust</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
