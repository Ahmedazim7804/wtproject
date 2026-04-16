import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import { api, categoryEmoji, timeAgo } from "../lib/api";

const categoryOptions = [
  { value: "", label: "All", icon: "📍" },
  { value: "pothole", label: "Pothole", icon: "🕳️" },
  { value: "streetlight", label: "Light", icon: "💡" },
  { value: "garbage", label: "Garbage", icon: "🗑️" },
  { value: "water", label: "Water", icon: "💧" },
  { value: "tree", label: "Tree", icon: "🌳" },
  { value: "road", label: "Road", icon: "🚧" },
  { value: "nowater", label: "No Water", icon: "🚰" },
  { value: "other", label: "Other", icon: "📢" },
];

const isValidCoordinate = (value) => typeof value === "number" && Number.isFinite(value);
const statusClass = {
  reported: "reported",
  inprogress: "inprogress",
  fixed: "fixed",
  rejected: "rejected",
};

const getIssueIcon = (status, selected) =>
  L.divIcon({
    className: "ns-marker-wrapper",
    html: `<span class="ns-marker ns-marker-${statusClass[status] || "reported"} ${selected ? "selected" : ""}"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

export default function MapPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [selectedIssueId, setSelectedIssueId] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("ns_map_filters");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setCategory(parsed.category || "");
      setStatus(parsed.status || "");
      setQuery(parsed.query || "");
    } catch {
      // ignore parse errors
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getIssues();
        setIssues(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const categoryOk = !category || issue.category === category;
      const statusOk = !status || issue.status === status;
      const searchOk =
        !q ||
        issue.title.toLowerCase().includes(q) ||
        issue.area.toLowerCase().includes(q) ||
        issue.city.toLowerCase().includes(q) ||
        issue.description.toLowerCase().includes(q);
      return categoryOk && statusOk && searchOk;
    });
  }, [issues, category, status, query]);

  const mapData = useMemo(
    () =>
      filtered.filter(
        (item) =>
          isValidCoordinate(item.location?.lat) &&
          isValidCoordinate(item.location?.lng),
      ),
    [filtered],
  );
  const selectedIssue = filtered.find((i) => i._id === selectedIssueId) || null;
  const mapCenter = useMemo(() => {
    if (!mapData.length) return [28.6139, 77.209];
    const lat = mapData.reduce((sum, issue) => sum + issue.location.lat, 0) / mapData.length;
    const lng = mapData.reduce((sum, issue) => sum + issue.location.lng, 0) / mapData.length;
    return [lat, lng];
  }, [mapData]);

  const saveMapFilters = () => {
    localStorage.setItem(
      "ns_map_filters",
      JSON.stringify({ category, status, query }),
    );
  };

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="map" />
        <main className="flex-1 p-0">
          <div style={{ display: "flex", height: "calc(100vh - 64px)" }}>
            <div
              style={{
                width: 360,
                background: "var(--bg)",
                borderRight: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
              }}
            >
              <div style={{ padding: 16, borderBottom: "1px solid var(--border)" }}>
                <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 10 }}>
                  Issue Map
                </h2>
                <div className="mb-2 flex items-center gap-2 rounded-lg border border-ns-border px-3 py-2">
                  <span className="text-sm text-ns-subtle">🔍</span>
                  <input
                    className="w-full border-none bg-transparent text-sm outline-none"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search area, city, title..."
                  />
                </div>
                <select
                  className="ns-input"
                  style={{ width: "100%", fontFamily: "inherit", fontSize: 13 }}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="reported">Reported</option>
                  <option value="inprogress">In Progress</option>
                  <option value="fixed">Fixed</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button className="ns-btn-ghost mt-2 w-full justify-center py-2 text-xs" onClick={saveMapFilters}>
                  Save Filter View
                </button>
              </div>

              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    marginBottom: 8,
                  }}
                >
                  FILTER BY CATEGORY
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {categoryOptions.map((opt) => (
                    <button
                      key={opt.value || "all"}
                      className={
                        category === opt.value ? "ns-btn-ghost px-2 py-1 text-xs" : "ns-btn-outline px-2 py-1 text-xs"
                      }
                      onClick={() => setCategory(opt.value)}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    marginBottom: 10,
                  }}
                >
                  MATCHING ISSUES ({filtered.length})
                </div>
                {loading ? (
                  <div style={{ color: "var(--text-muted)" }}>Loading issues...</div>
                ) : null}
                {error ? <div style={{ color: "var(--red)" }}>{error}</div> : null}
                {!loading && !error && filtered.length === 0 ? (
                  <div style={{ color: "var(--text-muted)" }}>No issues match the filters.</div>
                ) : null}
                {filtered.map((issue) => (
                  <button
                    key={issue._id}
                    onClick={() => setSelectedIssueId(issue._id)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: 12,
                      borderRadius: "var(--radius-sm)",
                      border:
                        selectedIssueId === issue._id
                          ? "1px solid var(--orange)"
                          : "1px solid var(--border)",
                      marginBottom: 8,
                      background:
                        selectedIssueId === issue._id ? "var(--orange-light)" : "var(--bg)",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span className={issue.urgency === "urgent" ? "ns-badge bg-red-100 text-red-700" : "ns-badge bg-ns-orangeLight text-ns-orange"}>
                        {issue.urgency === "urgent" ? "🚨 Urgent" : "Normal"}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--text-subtle)" }}>
                        {timeAgo(issue.createdAt)}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                      {issue.title}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {categoryEmoji(issue.category)} {issue.category} · ▲{" "}
                      {issue.upvotes?.length || 0} votes
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                      📍 {issue.area}, {issue.city}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, position: "relative", background: "#E7F0E8" }}>
              <div style={{ position: "absolute", inset: 0, padding: 20 }}>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    borderRadius: "var(--radius)",
                    border: "1px solid #C7D8C9",
                    overflow: "hidden",
                  }}
                >
                  {mapData.length > 0 ? (
                    <MapContainer
                      center={mapCenter}
                      zoom={12}
                      style={{ width: "100%", height: "100%" }}
                      scrollWheelZoom
                      key={`${mapCenter[0]}-${mapCenter[1]}-${mapData.length}`}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      {mapData.map((issue) => (
                        <Marker
                          key={issue._id}
                          position={[issue.location.lat, issue.location.lng]}
                          icon={getIssueIcon(issue.status, selectedIssueId === issue._id)}
                          eventHandlers={{
                            click: () => setSelectedIssueId(issue._id),
                          }}
                        >
                          <Popup>
                            <div style={{ minWidth: 220 }}>
                              <strong>{issue.title}</strong>
                              <div style={{ marginTop: 4, fontSize: 13 }}>
                                {categoryEmoji(issue.category)} {issue.category}
                              </div>
                              <div style={{ marginTop: 4, fontSize: 12, color: "#6b7280" }}>
                                📍 {issue.area}, {issue.city}
                              </div>
                              <div style={{ marginTop: 4, fontSize: 12 }}>
                                ▲ {issue.upvotes?.length || 0} votes
                              </div>
                            </div>
                          </Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  ) : (
                    <div
                      className="map-placeholder"
                      style={{ height: "100%", borderRadius: 0 }}
                    >
                      <div style={{ fontSize: 52, marginBottom: 16 }}>🗺️</div>
                      <div style={{ fontSize: 18, fontWeight: 600, color: "var(--text)" }}>
                        No mapped issues yet
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          color: "var(--text-muted)",
                          maxWidth: 340,
                          textAlign: "center",
                          marginTop: 8,
                        }}
                      >
                        Submit issues with location enabled from Report Issue to see
                        pins on the map.
                      </div>
                    </div>
                  )}
                  {selectedIssue ? (
                    <div
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: 14,
                        transform: "translateX(-50%)",
                        background: "var(--bg)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-sm)",
                        padding: "10px 12px",
                        minWidth: 300,
                        boxShadow: "var(--shadow)",
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{selectedIssue.title}</div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>
                        {categoryEmoji(selectedIssue.category)} {selectedIssue.category} ·{" "}
                        {selectedIssue.area}, {selectedIssue.city}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-subtle)", marginBottom: 6 }}>
                        Status: {selectedIssue.status}
                      </div>
                      <Link to={`/issue/${selectedIssue._id}`} className="ns-btn-outline px-2 py-1 text-xs">
                        Open Issue
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  right: 20,
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  padding: 14,
                  boxShadow: "var(--shadow)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 8,
                    color: "var(--text-muted)",
                  }}
                >
                  MAP LEGEND
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        background: "var(--red)",
                        borderRadius: "50%",
                      }}
                    ></div>{" "}
                    Reported
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        background: "var(--yellow)",
                        borderRadius: "50%",
                      }}
                    ></div>{" "}
                    In Progress
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        background: "var(--green)",
                        borderRadius: "50%",
                      }}
                    ></div>{" "}
                    Fixed
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
