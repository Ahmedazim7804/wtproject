import { useEffect, useMemo, useState } from "react";
import AppSidebar from "../components/AppSidebar";
import NavBar from "../components/NavBar";
import { api, getUser } from "../lib/api";

export default function LeaderboardPage() {
  const user = useMemo(() => getUser(), []);
  const [activeTab, setActiveTab] = useState("fame");
  const [leaders, setLeaders] = useState([]);
  const [shameLeaders, setShameLeaders] = useState([]);
  const [error, setError] = useState("");
  const [shameError, setShameError] = useState("");
  const [loading, setLoading] = useState(true);
  const [shameLoading, setShameLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getLeaderboard(100);
        setLeaders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getShameboard(100);
        setShameLeaders(data);
      } catch (err) {
        setShameError(err.message);
      } finally {
        setShameLoading(false);
      }
    };
    load();
  }, []);

  const me = leaders.find((entry) => entry._id === user?.id);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <>
      <NavBar />
      <div className="flex min-h-[calc(100vh-4rem)] bg-ns-bgAlt">
        <AppSidebar active="leaderboard" />
        <main className="flex-1 p-6 md:p-8">
          <h1 className="ns-page-title">🏆 Leaderboard</h1>
          <p className="ns-page-sub mt-1 mb-4">
            Track both community impact and local accountability.
          </p>

          <div className="mb-5 flex gap-2 border-b border-ns-border pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("fame")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                activeTab === "fame"
                  ? "bg-ns-orange text-white"
                  : "bg-white text-ns-textMuted"
              }`}
            >
              Wall of Fame
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("shame")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                activeTab === "shame"
                  ? "bg-ns-orange text-white"
                  : "bg-white text-ns-textMuted"
              }`}
            >
              Wall of Shame
            </button>
          </div>

          {activeTab === "fame" ? (
            <>
              <div className="mb-6 rounded-2xl border border-ns-orangeMid bg-ns-orangeLight p-5">
                <h3 className="mb-3 text-sm font-semibold text-amber-900">
                  How to earn points
                </h3>
                <div className="flex flex-wrap gap-5 text-sm text-amber-900/90">
                  <span>
                    📨 Submit report → <strong>+10 pts</strong>
                  </span>
                  <span>
                    ▲ Get 10 upvotes → <strong>+20 pts</strong>
                  </span>
                  <span>
                    ✅ Issue gets fixed → <strong>+50 pts</strong>
                  </span>
                  <span>
                    🚩 False report → <strong>−30 pts</strong>
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-ns-border bg-white shadow-soft">
                <div className="border-b border-ns-border px-5 py-4">
                  <h3 className="text-sm font-semibold">Wall of Fame Rankings</h3>
                </div>
                <div className="p-2">
                  {loading ? (
                    <div className="p-3 text-sm text-ns-textMuted">
                      Loading leaderboard...
                    </div>
                  ) : null}
                  {error ? (
                    <div className="p-3 text-sm text-red-700">{error}</div>
                  ) : null}
                  {!loading &&
                    !error &&
                    leaders.map((entry) => {
                      const isMe = entry._id === user?.id;
                      const isTopThree = entry.rank <= 3;
                      return (
                        <div
                          className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2 ${
                            isTopThree
                              ? "border border-ns-orangeMid bg-gradient-to-r from-ns-orangeLight to-white"
                              : isMe
                                ? "bg-ns-orangeLight"
                                : "hover:bg-ns-bgAlt"
                          }`}
                          key={entry._id}
                        >
                          <div
                            className={`w-8 text-center font-display text-lg font-bold ${
                              entry.rank === 1
                                ? "text-amber-600"
                                : entry.rank === 2
                                  ? "text-slate-400"
                                  : entry.rank === 3
                                    ? "text-amber-700"
                                    : ""
                            }`}
                          >
                            {entry.rank}
                          </div>
                          {isTopThree ? (
                            <span className="text-base leading-none" aria-hidden>
                              {medals[entry.rank - 1]}
                            </span>
                          ) : null}
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ns-orange font-display text-xs font-bold text-white">
                            {entry.name?.charAt(0)?.toUpperCase() || "U"}
                          </span>
                          <div className="flex-1 text-sm font-medium">
                            {entry.name}{" "}
                            {isMe ? (
                              <span className="text-xs text-ns-orange">
                                (You)
                              </span>
                            ) : null}
                          </div>
                          <div className="font-display text-sm font-bold text-ns-orange">
                            {entry.points}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
              {me ? (
                <p className="mt-3 text-sm text-ns-textMuted">
                  Your current rank is <strong>#{me.rank}</strong> with{" "}
                  <strong>{me.points}</strong> points.
                </p>
              ) : null}
            </>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-ns-border bg-white shadow-soft">
              <div className="border-b border-ns-border px-5 py-4">
                <h3 className="text-sm font-semibold">
                  Localities with highest issue load
                </h3>
                <p className="mt-1 text-xs text-ns-textMuted">
                  Ranked by total issues mapped to each MLA locality.
                </p>
              </div>
              <div className="p-2">
                {shameLoading ? (
                  <div className="p-3 text-sm text-ns-textMuted">
                    Loading wall of shame...
                  </div>
                ) : null}
                {shameError ? (
                  <div className="p-3 text-sm text-red-700">{shameError}</div>
                ) : null}
                {!shameLoading && !shameError && shameLeaders.length === 0 ? (
                  <div className="p-3 text-sm text-ns-textMuted">
                    No MLA-linked issue data found yet.
                  </div>
                ) : null}
                {!shameLoading &&
                  !shameError &&
                  shameLeaders.map((entry) => (
                    <div
                      className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-ns-bgAlt"
                      key={entry._id}
                    >
                      <div className="w-8 text-center font-display text-lg font-bold text-red-600">
                        {entry.rank}
                      </div>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-100 font-display text-xs font-bold text-red-700">
                        🏛️
                      </span>
                      <div className="flex-1">
                        <div className="text-sm font-semibold">
                          {entry.area}, {entry.city}
                        </div>
                        <div className="text-xs text-ns-textMuted">
                          {entry.mlaName} ({entry.party})
                        </div>
                      </div>
                      <div className="text-right text-xs">
                        <div className="font-display text-sm font-bold text-red-700">
                          {entry.issueCount} issues
                        </div>
                        <div className="text-ns-textMuted">
                          {entry.unresolvedCount} unresolved
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
