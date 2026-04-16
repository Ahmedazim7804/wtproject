import { Link, useNavigate } from "react-router-dom";
import { logout } from "../lib/api";

export default function AppSidebar({ active = "" }) {
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/");
  };

  return (
    <aside className="sticky top-16 h-auto w-full shrink-0 overflow-x-auto border-r border-ns-border/70 bg-white/95 px-2 py-4 backdrop-blur-sm lg:h-[calc(100vh-4rem)] lg:w-60 lg:overflow-y-auto">
      <div className="mb-2 space-y-1">
        <span className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ns-subtle">
          Menu
        </span>
        <Link
          to="/dashboard"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "dashboard" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">🏠</span> Dashboard
        </Link>
        <Link
          to="/feed"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "feed" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">📋</span> Browse Issues
        </Link>
        <Link
          to="/report"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "report" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">➕</span> Report Issue
        </Link>
        <Link
          to="/map"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "map" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">🗺️</span> Issue Map
        </Link>
        <Link
          to="/leaderboard"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "leaderboard" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">🏆</span> Leaderboard
        </Link>
      </div>
      <div className="mx-2 my-3 h-px bg-ns-border" />
      <div className="space-y-1">
        <span className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ns-subtle">
          Account
        </span>
        <Link
          to="/profile"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active === "profile" ? "bg-ns-orangeLight text-ns-orange" : "text-ns-textMuted hover:bg-ns-bgAlt hover:text-ns-text"}`}
        >
          <span className="text-base">👤</span> My Profile
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-ns-textMuted transition hover:bg-ns-bgAlt hover:text-ns-text"
        >
          <span className="text-base">🚪</span> Log Out
        </button>
      </div>
    </aside>
  );
}
