import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import StatusBadge from "../components/StatusBadge";
import { api, categoryEmoji, getUser, timeAgo } from "../lib/api";

export default function ProfilePage() {
  const authUser = useMemo(() => getUser(), []);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getMyProfile();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const user = profile?.user || authUser;
  const stats = profile?.stats || {
    totalReports: 0,
    fixedReports: 0,
    upvotedCount: 0,
    commentsCount: 0,
    rank: "-",
  };
  const myIssues = profile?.myIssues || [];

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="profile" />
        <main className="flex-1 p-6 md:p-8">
          {error ? (
            <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{error}</div>
          ) : null}
          <div className="ns-card mb-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-ns-orange font-display text-2xl font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1">
                <h1 className="font-display text-2xl font-bold">
                  {user?.name || "Citizen"}
                </h1>
                <p className="text-sm text-ns-textMuted">
                  📍 {user?.area ? `${user.area}, ` : ""}
                  {user?.city || "Unknown city"} · Member since{" "}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "recently"}
                </p>
                <div className="mt-3 flex flex-wrap gap-6">
                  <div className="text-center">
                    <div className="font-display text-xl font-bold text-ns-orange">
                      {stats.totalReports}
                    </div>
                    <div className="text-xs text-ns-textMuted">
                      Reports
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-display text-xl font-bold text-emerald-600">
                      {stats.fixedReports}
                    </div>
                    <div className="text-xs text-ns-textMuted">
                      Fixed
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-display text-xl font-bold text-ns-orange">
                      {user?.points || 0}
                    </div>
                    <div className="text-xs text-ns-textMuted">
                      Points
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-display text-xl font-bold">
                      #{stats.rank}
                    </div>
                    <div className="text-xs text-ns-textMuted">
                      Rank
                    </div>
                  </div>
                </div>
              </div>
              <button className="ns-btn-outline" disabled>
                Edit Profile (Soon)
              </button>
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-ns-orangeMid bg-ns-orangeLight px-4 py-3 text-sm text-amber-900">
            Your civic impact is in the top <strong>#{stats.rank}</strong> with{" "}
            <strong>{stats.totalReports}</strong> reports and{" "}
            <strong>{stats.fixedReports}</strong> fixed outcomes.
          </div>

          <div className="ns-card mb-6">
            <h3 className="mb-3 text-sm font-semibold">
              My Badges
            </h3>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-ns-orangeMid bg-ns-orangeLight px-4 py-3 text-center">
                <div className="mb-1 text-2xl">🌟</div>
                <div className="text-xs font-semibold text-amber-900">
                  First Report
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-100 px-4 py-3 text-center">
                <div className="mb-1 text-2xl">✅</div>
                <div className="text-xs font-semibold text-emerald-900">
                  Issue Fixer
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-100 px-4 py-3 text-center">
                <div className="mb-1 text-2xl">🔥</div>
                <div className="text-xs font-semibold text-amber-900">
                  Community Member
                </div>
              </div>
              <div className="rounded-xl border border-dashed border-ns-border bg-ns-bgAlt px-4 py-3 text-center opacity-70">
                <div className="mb-1 text-2xl">🏆</div>
                <div className="text-xs font-semibold text-ns-textMuted">
                  Top 10 (locked)
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-4 flex flex-wrap gap-2 border-b border-ns-border pb-3">
              <button className="rounded-full bg-ns-orange px-4 py-1.5 text-sm font-medium text-white">
                My Reports ({stats.totalReports})
              </button>
              <button className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-ns-textMuted">
                Upvoted ({stats.upvotedCount})
              </button>
              <button className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-ns-textMuted">
                Comments ({stats.commentsCount})
              </button>
            </div>

            {loading ? (
              <div className="mb-3 rounded-lg bg-white p-3 text-sm text-ns-textMuted">
                Loading your profile...
              </div>
            ) : null}
            {!loading && myIssues.length === 0 ? (
              <div className="mb-3 rounded-lg bg-white p-3 text-sm text-ns-textMuted">
                No reports yet. <Link to="/report">Create your first report.</Link>
              </div>
            ) : null}
            {myIssues.map((issue) => (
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
                <div className="text-xs text-ns-subtle">
                  ▲ {issue.upvotes?.length || 0} upvotes · {timeAgo(issue.createdAt)}
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
