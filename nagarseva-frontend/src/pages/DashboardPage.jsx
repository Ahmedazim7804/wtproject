import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import StatusBadge from "../components/StatusBadge";
import { api, categoryEmoji, getUser, timeAgo } from "../lib/api";

export default function DashboardPage() {
  const user = useMemo(() => getUser(), []);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getIssues();
        setIssues(data);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  const myIssues = issues.filter(
    (i) => i.reportedBy?._id === user?.id || i.reportedBy === user?.id,
  );
  const fixedIssues = myIssues.filter((i) => i.status === "fixed");
  const recent = issues.slice(0, 4);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="dashboard" />

        <main className="flex-1 p-6 md:p-8">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="ns-page-title">
                {greeting}, {user?.name?.split(" ")[0]} 👋
              </h1>
              <p className="ns-page-sub mt-1">
                Here's what's happening in your area today.
              </p>
            </div>
            <Link to="/report" className="ns-btn-primary">
              + Report New Issue
            </Link>
          </div>

          <div className="mb-6 rounded-xl border border-ns-orangeMid bg-ns-orangeLight px-4 py-3 text-sm text-amber-900">
            <strong>My Impact:</strong> You reported <strong>{myIssues.length}</strong>{" "}
            issues, helped resolve <strong>{fixedIssues.length}</strong>, and earned{" "}
            <strong>{user?.points || 0}</strong> points so far.
          </div>

          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="ns-card">
              <div className="text-xs font-medium text-ns-textMuted">My Reports</div>
              <div className="font-display text-3xl font-bold text-ns-orange">
                {myIssues.length}
              </div>
            </div>
            <div className="ns-card">
              <div className="text-xs font-medium text-ns-textMuted">Issues Fixed</div>
              <div className="font-display text-3xl font-bold text-emerald-600">
                {fixedIssues.length}
              </div>
            </div>
            <div className="ns-card">
              <div className="text-xs font-medium text-ns-textMuted">Reputation Points</div>
              <div className="font-display text-3xl font-bold text-ns-orange">
                {user?.points || 0}
              </div>
            </div>
            <div className="ns-card">
              <div className="text-xs font-medium text-ns-textMuted">Total Issues</div>
              <div className="font-display text-3xl font-bold">{issues.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                  Recent Issues Near You
                </h3>
                <Link
                  to="/feed"
                  style={{ fontSize: 13, color: "var(--orange)" }}
                >
                  View all
                </Link>
              </div>

              {error && (
                <div className="rounded-lg bg-red-100 p-4 text-red-700">{error}</div>
              )}
              {!error && recent.length === 0 && (
                <div className="rounded-xl border border-dashed border-ns-border bg-white p-8 text-center text-ns-textMuted">
                  No issues found
                </div>
              )}

              {recent.map((issue) => (
                <Link
                  key={issue._id}
                  to={`/issue/${issue._id}`}
                  className="mb-3 block rounded-2xl border border-ns-border bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-ns-orange/40"
                >
                  <div className="mb-2 flex justify-between">
                    <span className="ns-badge bg-ns-orangeLight text-ns-orange">
                      {categoryEmoji(issue.category)} {issue.category}
                    </span>
                    <StatusBadge status={issue.status} />
                  </div>
                  <div className="mb-1 text-sm font-semibold">{issue.title}</div>
                  <div className="flex flex-wrap gap-3 text-xs text-ns-subtle">
                    ▲ {issue.upvotes?.length || 0} upvotes ·{" "}
                    {timeAgo(issue.createdAt)}
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-5">
              <div className="ns-card">
                <div className="mb-3">
                  <h3>Quick Actions</h3>
                </div>
                <div className="flex flex-col gap-2">
                  <Link to="/report" className="ns-btn-primary">
                    ➕ Report an Issue
                  </Link>
                  <Link to="/feed" className="ns-btn-ghost">
                    📋 Browse All Issues
                  </Link>
                  <Link to="/map" className="ns-btn-outline">
                    🗺️ View Issue Map
                  </Link>
                </div>
              </div>
              <div className="ns-card">
                <div className="mb-3">
                  <h3>Your Info</h3>
                </div>
                <div className="flex flex-col gap-2 text-sm text-ns-textMuted">
                  <div>📧 {user?.email}</div>
                  <div>📍 {user?.city}</div>
                  <div>🏆 {user?.points || 0} reputation points</div>
                  <div>👤 Role: {user?.role}</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
