import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NavBar from "../components/NavBar";
import StatusBadge from "../components/StatusBadge";
import { api, categoryEmoji, timeAgo } from "../lib/api";

export default function AdminPage() {
  const [allIssues, setAllIssues] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const data = await api.adminGetIssues();
        if (!active) return;
        setAllIssues(data);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      }
    };

    run();

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let items = [...allIssues];
    if (query) {
      const q = query.toLowerCase();
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.area.toLowerCase().includes(q) ||
          i.city.toLowerCase().includes(q),
      );
    }
    if (statusFilter) items = items.filter((i) => i.status === statusFilter);
    return items;
  }, [allIssues, query, statusFilter]);

  const stats = useMemo(
    () => ({
      total: allIssues.length,
      open: allIssues.filter((i) => i.status === "reported").length,
      progress: allIssues.filter((i) => i.status === "inprogress").length,
      fixed: allIssues.filter((i) => i.status === "fixed").length,
    }),
    [allIssues],
  );

  const updateStatus = async (id, status) => {
    try {
      await api.adminUpdateStatus(id, status);
      setAllIssues((prev) =>
        prev.map((i) => (i._id === id ? { ...i, status } : i)),
      );
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <NavBar adminMode />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <aside className="sticky top-16 h-auto w-full shrink-0 overflow-x-auto border-r border-ns-border bg-white/95 p-3 lg:h-[calc(100vh-4rem)] lg:w-64 lg:overflow-y-auto">
          <div className="mb-2">
            <span className="px-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ns-subtle">
              Admin Menu
            </span>
            <Link
              to="/admin"
              className="mt-2 flex items-center gap-2 rounded-lg bg-ns-orangeLight px-3 py-2 text-sm font-medium text-ns-orange"
            >
              <span className="text-base">📋</span> All Issues
            </Link>
          </div>
          <div className="my-3 h-px bg-ns-border" />
          <div>
            <span className="px-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ns-subtle">
              Quick Stats
            </span>
            <div className="mt-2 space-y-1 rounded-lg bg-ns-bgAlt p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ns-textMuted">Total</span>
                <strong>{stats.total}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ns-textMuted">Open</span>
                <strong className="text-red-600">{stats.open}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ns-textMuted">In Progress</span>
                <strong className="text-amber-600">{stats.progress}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-ns-textMuted">Fixed</span>
                <strong className="text-emerald-600">{stats.fixed}</strong>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6 md:p-8">
          <h1 className="ns-page-title">Admin Panel</h1>
          <p className="ns-page-sub mt-1 mb-4">Manage and update civic issue reports</p>

          <div className="mb-4 flex flex-wrap gap-3">
            <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-ns-border bg-white px-3 py-2">
              <span className="text-sm text-ns-subtle">🔍</span>
              <input
                className="w-full border-none bg-transparent text-sm outline-none"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search issues..."
              />
            </div>
            <select
              className="ns-input w-auto min-w-[150px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="reported">Reported</option>
              <option value="inprogress">In Progress</option>
              <option value="fixed">Fixed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {error && <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{error}</div>}

          <div className="overflow-x-auto rounded-2xl border border-ns-border bg-white shadow-soft">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-ns-bgAlt text-xs uppercase tracking-wide text-ns-textMuted">
                  <th className="px-4 py-3 text-left">Issue</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Location</th>
                  <th className="px-4 py-3 text-left">Votes</th>
                  <th className="px-4 py-3 text-left">MLA</th>
                  <th className="px-4 py-3 text-left">Reported</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Update</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((issue) => (
                  <tr key={issue._id} className="border-t border-ns-border hover:bg-ns-bgAlt/50">
                    <td className="max-w-[240px] px-4 py-3 align-top">
                      <Link
                        to={`/issue/${issue._id}`}
                        className="text-sm font-semibold text-ns-text hover:text-ns-orange"
                      >
                        {issue.title}
                      </Link>
                      <div className="mt-1 text-xs text-ns-textMuted">
                        By {issue.reportedBy?.name || "Unknown"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="ns-badge bg-ns-orangeLight text-ns-orange">
                        {categoryEmoji(issue.category)} {issue.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ns-textMuted">
                      {issue.area}, {issue.city}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ns-orange">
                      {issue.upvotes?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-xs text-ns-textMuted">
                      {issue.assignedMla
                        ? `${issue.assignedMla.name} (${issue.assignedMla.party})`
                        : "MLA mapping unavailable"}
                    </td>
                    <td className="px-4 py-3 text-xs text-ns-textMuted">
                      {timeAgo(issue.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-md border border-ns-border px-2 py-1 text-xs"
                        value={issue.status}
                        onChange={(e) =>
                          updateStatus(issue._id, e.target.value)
                        }
                      >
                        <option value="reported">Reported</option>
                        <option value="inprogress">In Progress</option>
                        <option value="fixed">Fixed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-ns-textMuted">
                      No issues found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}
