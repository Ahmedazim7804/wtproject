import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import NavBar from "../components/NavBar";
import StatusBadge from "../components/StatusBadge";
import {
  api,
  backendBase,
  categoryEmoji,
  getUser,
  isLoggedIn,
  timeAgo,
} from "../lib/api";

function TimelineStep({
  icon,
  title,
  subtitle,
  bg,
  active = false,
  dashed = false,
}) {
  return (
    <div className="mb-2 flex items-start gap-4">
      <div className="flex flex-col items-center">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${dashed ? "border-2 border-dashed border-ns-border bg-ns-bgAlt" : ""}`}
          style={!dashed ? { background: bg } : undefined}
        >
          {icon}
        </div>
        <div className="h-8 w-[2px] bg-ns-border" />
      </div>
      <div className="pt-1">
        <strong className={`text-sm ${active ? "text-ns-text" : "text-ns-textMuted"}`}>{title}</strong>
        <p className="text-xs text-ns-textMuted">{subtitle}</p>
      </div>
    </div>
  );
}

export default function IssueDetailPage() {
  const { id } = useParams();
  const user = getUser();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const prevStatusRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const [issueData, commentsData] = await Promise.all([
        api.getIssue(id),
        api.getComments(id),
      ]);
      if (
        prevStatusRef.current &&
        prevStatusRef.current !== issueData.status
      ) {
        setNotice(`Status changed to "${issueData.status}"`);
        window.setTimeout(() => setNotice(""), 3500);
      }
      prevStatusRef.current = issueData.status;
      setIssue(issueData);
      setComments(commentsData);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const [issueData, commentsData] = await Promise.all([
          api.getIssue(id),
          api.getComments(id),
        ]);
        if (!active) return;
        setIssue(issueData);
        setComments(commentsData);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      load();
    }, 30000);
    return () => clearInterval(timer);
  }, [load]);

  const handleUpvote = async () => {
    if (!isLoggedIn()) return;
    try {
      await api.upvoteIssue(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleFlag = async () => {
    if (!isLoggedIn()) return;
    try {
      await api.flagIssue(id);
      load();
      setNotice("Report flagged for review. Thank you.");
    } catch (err) {
      setError(err.message);
    }
  };

  const submitComment = async () => {
    if (!isLoggedIn() || !commentText.trim()) return;
    try {
      await api.addComment(id, commentText.trim());
      setCommentText("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const copyIssueLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Issue link copied to clipboard.");
      window.setTimeout(() => setNotice(""), 2200);
    } catch {
      setError("Unable to copy link.");
    }
  };

  return (
    <>
      <NavBar />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4 text-sm text-ns-textMuted">
          <Link to="/feed" className="text-ns-orange">
            Browse Issues
          </Link>{" "}
          / Issue Detail
        </div>

        {error && <div className="mb-4 rounded-lg bg-red-100 p-4 text-red-700">Error: {error}</div>}
        {notice && (
          <div className="mb-4 rounded-lg border border-ns-orangeMid bg-ns-orangeLight p-3 text-sm text-amber-900">
            {notice}
          </div>
        )}
        {!error && !issue && (
          <div className="rounded-2xl border border-ns-border bg-white p-12 text-center text-ns-textMuted">
            Loading issue...
          </div>
        )}

        {issue && (
          <>
            <div className="ns-card mb-5">
              <div className="mb-4 flex flex-wrap gap-2">
                {issue.urgency === "urgent" ? (
                  <span className="ns-badge bg-red-100 text-red-800">🚨 Urgent</span>
                ) : null}
                <span className="ns-badge bg-ns-orangeLight text-ns-orange">
                  {categoryEmoji(issue.category)} {issue.category}
                </span>
                <span className="text-sm text-ns-subtle">
                  📍 {issue.area}, {issue.city}
                </span>
                <StatusBadge status={issue.status} />
              </div>

              <h1 className="mb-3 font-display text-2xl font-bold">
                {issue.title}
              </h1>
              <p className="mb-4 text-sm leading-7 text-ns-text">
                {issue.description}
              </p>

              {issue.photo ? (
                <img
                  src={`${backendBase}/uploads/${issue.photo}`}
                  className="mb-4 max-h-80 w-full rounded-2xl border border-ns-border object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    className={`rounded-lg border px-3 py-1.5 text-sm transition ${user && issue.upvotes?.includes(user.id) ? "border-ns-orange bg-ns-orangeLight text-ns-orange" : "border-ns-border text-ns-textMuted hover:border-ns-orange/40 hover:text-ns-orange"}`}
                    onClick={handleUpvote}
                  >
                    ▲ {issue.upvotes?.length || 0} Upvotes
                  </button>
                  <button className="ns-btn-outline px-3 py-1.5 text-xs" onClick={handleFlag}>
                    🚩 Flag
                  </button>
                  <button className="ns-btn-ghost px-3 py-1.5 text-xs" onClick={copyIssueLink}>
                    Share
                  </button>
                </div>
                <div className="text-xs text-ns-textMuted">
                  Reported by{" "}
                  <strong>{issue.reportedBy?.name || "Anonymous"}</strong> ·{" "}
                  {timeAgo(issue.createdAt)}
                </div>
              </div>
            </div>

            <div className="ns-card mb-5">
              <h3 className="mb-3 text-base font-semibold">Responsible MLA</h3>
              {issue.assignedMla ? (
                <div className="space-y-1 text-sm text-ns-textMuted">
                  <div>
                    <strong className="text-ns-text">{issue.assignedMla.name}</strong>{" "}
                    ({issue.assignedMla.party})
                  </div>
                  <div>
                    Area: {issue.assignedMla.area}, {issue.assignedMla.city}
                  </div>
                  {issue.assignedMla.contactPhone ? (
                    <div>Phone: {issue.assignedMla.contactPhone}</div>
                  ) : null}
                  {issue.assignedMla.contactEmail ? (
                    <div>Email: {issue.assignedMla.contactEmail}</div>
                  ) : null}
                  {issue.assignedMla.officeAddress ? (
                    <div>Office: {issue.assignedMla.officeAddress}</div>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-ns-textMuted">
                  MLA mapping unavailable for this locality.
                </p>
              )}
            </div>

            <div className="ns-card mb-5">
              <h3 className="mb-4 text-base font-semibold">
                Status Timeline
              </h3>
              <TimelineStep
                icon="📨"
                title="Issue Reported"
                subtitle={`By ${issue.reportedBy?.name || "Anonymous"} · ${timeAgo(issue.createdAt)}`}
                bg="var(--red-light)"
                active
              />
              {issue.status !== "reported" ? (
                <TimelineStep
                  icon="🔧"
                  title="In Progress"
                  subtitle="Admin acknowledged the issue"
                  bg="var(--yellow-light)"
                  active={issue.status === "inprogress"}
                />
              ) : (
                <TimelineStep
                  icon="🔧"
                  title="In Progress"
                  subtitle="Pending..."
                  bg="var(--bg-alt)"
                  dashed
                />
              )}
              {issue.status === "fixed" ? (
                <TimelineStep
                  icon="✅"
                  title="Fixed"
                  subtitle="Issue has been resolved"
                  bg="var(--green-light)"
                  active
                />
              ) : (
                <TimelineStep
                  icon="✅"
                  title="Fixed"
                  subtitle="Pending..."
                  bg="var(--bg-alt)"
                  dashed
                />
              )}
              {issue.adminNote ? (
                <div className="mt-3 rounded-lg bg-ns-orangeLight px-3 py-2 text-sm text-amber-900">
                  <strong>Admin note:</strong> {issue.adminNote}
                </div>
              ) : null}
              {issue.statusHistory?.length ? (
                <div className="mt-4">
                  <div className="mb-2 text-[11px] uppercase tracking-wider text-ns-subtle">
                    Status History
                  </div>
                  {issue.statusHistory
                    .slice()
                    .reverse()
                    .map((entry, idx) => (
                      <div
                        key={`${entry.at}-${idx}`}
                        className="mb-1 text-sm text-ns-textMuted"
                      >
                        • <strong>{entry.status}</strong> by{" "}
                        {entry.changedBy?.name || "system"} ·{" "}
                        {timeAgo(entry.at)}{" "}
                        {entry.note ? `— ${entry.note}` : ""}
                      </div>
                    ))}
                </div>
              ) : null}
            </div>

            <div className="ns-card">
              <h3 className="mb-4 text-base font-semibold">
                Comments ({comments.length})
              </h3>
              <div className="mb-5 space-y-4">
                {comments.length === 0 ? (
                  <p className="text-sm text-ns-textMuted">
                    No comments yet. Be the first!
                  </p>
                ) : null}
                {comments.map((c) => (
                  <div key={c._id} className="flex gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ns-orange font-display text-xs font-bold text-white">
                      {c.user?.name?.charAt(0) || "?"}
                    </span>
                    <div className="flex-1 rounded-lg bg-ns-bgAlt px-3 py-2">
                      <div className="mb-1 flex items-center justify-between">
                        <strong className="text-sm">{c.user?.name || "Anonymous"}</strong>
                        <span className="text-xs text-ns-subtle">
                          {timeAgo(c.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-ns-textMuted">
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {isLoggedIn() ? (
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ns-orange font-display text-xs font-bold text-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "?"}
                  </span>
                  <div className="flex-1">
                    <textarea
                      className="ns-input min-h-24"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                    ></textarea>
                    <div className="mt-2 flex justify-end">
                      <button className="ns-btn-primary px-3 py-1.5 text-xs" onClick={submitComment}>
                        Post Comment
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-ns-textMuted">
                  <Link to="/login" className="text-ns-orange">
                    Log in
                  </Link>{" "}
                  to add a comment.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
