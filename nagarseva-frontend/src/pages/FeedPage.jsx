import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import StatusBadge from "../components/StatusBadge";
import { api, categoryEmoji, timeAgo } from "../lib/api";

export default function FeedPage() {
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [tab, setTab] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("ns_feed_filters");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setSearch(parsed.search || "");
      setStatus(parsed.status || "");
      setCategory(parsed.category || "");
      setTab(parsed.tab || "");
    } catch {
      // no-op
    }
  }, []);

  const saveCurrentFilters = () => {
    localStorage.setItem(
      "ns_feed_filters",
      JSON.stringify({ search, status, category, tab }),
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setCategory("");
    setTab("");
    localStorage.removeItem("ns_feed_filters");
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await api.getIssues({
          q: search,
          category,
          status: status || (tab && tab !== "urgent" ? tab : ""),
          sort: "newest",
          limit: 100,
        });
        setIssues(data);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [search, status, category, tab]);

  const visibleIssues = useMemo(() => {
    let filtered = [...issues];
    if (tab === "urgent")
      filtered = filtered.filter((i) => i.urgency === "urgent");
    return filtered;
  }, [issues, tab]);

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="feed" />

        <main className="flex-1 p-6 md:p-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="ns-page-title">Browse Issues</h1>
              <p className="ns-page-sub mt-1">
                {visibleIssues.length} issues reported
              </p>
            </div>
            <Link to="/map" className="ns-btn-outline">
              🗺️ View on Map
            </Link>
          </div>

          <div className="mb-5 flex flex-wrap gap-3">
            <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-ns-border bg-white px-3 py-2">
              <span className="text-sm text-ns-subtle">🔍</span>
              <input
                className="w-full border-none bg-transparent text-sm outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues..."
              />
            </div>
            <select
              className="ns-input w-auto min-w-[150px]"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="reported">Reported</option>
              <option value="inprogress">In Progress</option>
              <option value="fixed">Fixed</option>
            </select>
            <select
              className="ns-input w-auto min-w-[170px]"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="pothole">Pothole</option>
              <option value="streetlight">Streetlight</option>
              <option value="garbage">Garbage</option>
              <option value="water">Water</option>
              <option value="tree">Tree</option>
              <option value="road">Road</option>
              <option value="nowater">No Water</option>
              <option value="other">Other</option>
            </select>
            <button className="ns-btn-ghost px-3 py-2 text-xs" onClick={saveCurrentFilters}>
              Save Filters
            </button>
            <button className="ns-btn-outline px-3 py-2 text-xs" onClick={clearFilters}>
              Clear
            </button>
          </div>

          <div className="mb-5 flex flex-wrap gap-2 border-b border-ns-border pb-3">
            <button
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === "" ? "bg-ns-orange text-white" : "bg-white text-ns-textMuted hover:text-ns-text"}`}
              onClick={() => setTab("")}
            >
              All Issues
            </button>
            <button
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === "urgent" ? "bg-ns-orange text-white" : "bg-white text-ns-textMuted hover:text-ns-text"}`}
              onClick={() => setTab("urgent")}
            >
              🚨 Urgent
            </button>
            <button
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === "reported" ? "bg-ns-orange text-white" : "bg-white text-ns-textMuted hover:text-ns-text"}`}
              onClick={() => setTab("reported")}
            >
              Open
            </button>
            <button
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === "fixed" ? "bg-ns-orange text-white" : "bg-white text-ns-textMuted hover:text-ns-text"}`}
              onClick={() => setTab("fixed")}
            >
              ✅ Fixed
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-100 p-4 text-red-800">
              Error: {error}
            </div>
          )}
          {loading && (
            <div className="mb-4 rounded-lg bg-white p-4 text-ns-textMuted">
              Loading issues...
            </div>
          )}

          {!error &&
            visibleIssues.map((issue) => (
              <Link
                key={issue._id}
                to={`/issue/${issue._id}`}
                className="mb-3 block rounded-2xl border border-ns-border bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-ns-orange/40"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {issue.urgency === "urgent" ? (
                      <span className="ns-badge bg-red-100 text-red-800">🚨 Urgent</span>
                    ) : null}
                    <span className="ns-badge bg-ns-orangeLight text-ns-orange">
                      {categoryEmoji(issue.category)} {issue.category}
                    </span>
                    <span className="flex items-center text-xs text-ns-subtle">
                      📍 {issue.area}, {issue.city}
                    </span>
                  </div>
                  <StatusBadge status={issue.status} />
                </div>
                <div className="mb-1 text-sm font-semibold">{issue.title}</div>
                <div className="mb-3 text-sm text-ns-textMuted">
                  {issue.description.slice(0, 120)}
                  {issue.description.length > 120 ? "..." : ""}
                </div>
                <div className="mb-2 text-xs text-ns-textMuted">
                  🏛️{" "}
                  {issue.assignedMla
                    ? `${issue.assignedMla.name} (${issue.assignedMla.party})`
                    : "MLA mapping unavailable for this locality."}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-ns-subtle">
                  <span>▲ {issue.upvotes?.length || 0} upvotes</span>
                  <span>👤 {issue.reportedBy?.name || "Anonymous"}</span>
                  <span>{timeAgo(issue.createdAt)}</span>
                </div>
              </Link>
            ))}
        </main>
      </div>
    </>
  );
}
