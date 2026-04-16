import { Link, NavLink, useNavigate } from "react-router-dom";
import { getUser, logout } from "../lib/api";

function NavItem({ to, children }) {
  return (
    <li>
      <NavLink
        to={to}
        className={({ isActive }) =>
          `text-sm font-medium transition ${isActive ? "text-ns-orange" : "text-ns-textMuted hover:text-ns-orange"}`
        }
        end={to === "/"}
      >
        {children}
      </NavLink>
    </li>
  );
}

export default function NavBar({ authMode = false, adminMode = false }) {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (authMode) {
    return (
      <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-ns-border/70 bg-white/90 px-6 backdrop-blur-md md:px-10">
        <Link to="/" className="font-display text-xl font-bold text-ns-text">
          Nagar<span>Seva</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/login" className="ns-btn-outline">
            Log In
          </Link>
          <Link to="/register" className="ns-btn-primary">
            Sign Up
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-ns-border/70 bg-white/90 px-4 backdrop-blur-md md:px-8">
      <Link to="/" className="flex items-center font-display text-xl font-bold text-ns-text">
        Nagar<span>Seva</span>
        {adminMode && (
          <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
            ADMIN
          </span>
        )}
      </Link>

      {!adminMode && (
        <ul className="hidden list-none items-center gap-6 md:flex">
          <NavItem to="/">Home</NavItem>
          <NavItem to="/feed">Browse Issues</NavItem>
          <NavItem to="/map">Map</NavItem>
          <NavItem to="/leaderboard">Leaderboard</NavItem>
        </ul>
      )}

      <div className="flex items-center gap-2" id="navActions">
        {user ? (
          <>
            {!adminMode && (
              <Link to="/report" className="ns-btn-primary hidden sm:inline-flex">
                + Report Issue
              </Link>
            )}
            {!adminMode && (
              <Link
                to="/profile"
                className="hidden items-center gap-2 text-sm text-ns-textMuted sm:flex"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ns-orange font-display text-xs font-bold text-white">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
                {user.name?.split(" ")[0] || "User"}
              </Link>
            )}
            {adminMode && (
              <Link to="/feed" className="ns-btn-outline px-3 py-1.5 text-xs">
                ← Back to Site
              </Link>
            )}
            <button onClick={handleLogout} className="ns-btn-outline px-3 py-1.5 text-xs">
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="ns-btn-outline">
              Log In
            </Link>
            <Link to="/register" className="ns-btn-primary">
              Report Issue
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
