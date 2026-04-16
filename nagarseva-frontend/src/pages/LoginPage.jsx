import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { api, isLoggedIn } from "../lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isLoggedIn()) return <Navigate to="/dashboard" replace />;

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await api.login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar authMode />
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-ns-bgAlt px-4 py-10">
        <div className="ns-card w-full max-w-md">
          <div className="mb-6 text-center">
            <div className="mb-2 text-4xl">👋</div>
            <h2 className="font-display text-2xl font-bold">Welcome back</h2>
            <p className="mt-1 text-sm text-ns-textMuted">
              Log in to your NagarSeva account
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold">Email Address</label>
            <input
              className="ns-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold">Password</label>
            <input
              className="ns-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Enter your password"
            />
          </div>

          <button
            onClick={handleLogin}
            className="ns-btn-primary w-full py-3"
          >
            {loading ? "Please wait..." : "Log In →"}
          </button>

          <p className="mt-4 text-center text-sm text-ns-textMuted">
            Don't have an account? <Link to="/register">Sign up free</Link>
          </p>
        </div>
      </div>
    </>
  );
}
