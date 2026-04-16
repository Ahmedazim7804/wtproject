import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { api, isLoggedIn } from "../lib/api";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Delhi");
  const [area, setArea] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isLoggedIn()) return <Navigate to="/dashboard" replace />;

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password)
      return setError("Please fill in all required fields");
    if (password !== confirmPassword) return setError("Passwords do not match");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");

    setError("");
    setLoading(true);

    try {
      await api.register(
        `${firstName} ${lastName}`,
        email,
        password,
        city,
        area,
      );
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
        <div className="ns-card w-full max-w-xl">
          <div className="mb-6 text-center">
            <div className="mb-2 text-4xl">🗺️</div>
            <h2 className="font-display text-2xl font-bold">Join NagarSeva</h2>
            <p className="mt-1 text-sm text-ns-textMuted">
              Create your free account and start making your city better
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold">First Name</label>
              <input
                className="ns-input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                type="text"
                placeholder="Rohit"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">Last Name</label>
              <input
                className="ns-input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                type="text"
                placeholder="Sharma"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold">Email Address</label>
            <input
              className="ns-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="rohit@example.com"
            />
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold">City</label>
              <select className="ns-input" value={city} onChange={(e) => setCity(e.target.value)}>
                <option>Delhi</option>
                <option>Mumbai</option>
                <option>Bangalore</option>
                <option>Chennai</option>
                <option>Hyderabad</option>
                <option>Pune</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">Area / Locality</label>
              <input
                className="ns-input"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                type="text"
                placeholder="e.g. Laxmi Nagar"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold">Password</label>
            <input
              className="ns-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Create a strong password"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1 block text-sm font-semibold">Confirm Password</label>
            <input
              className="ns-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              placeholder="Repeat your password"
            />
          </div>

          <button
            onClick={handleRegister}
            className="ns-btn-primary w-full py-3"
          >
            {loading ? "Please wait..." : "Create My Account →"}
          </button>

          <p className="mt-4 text-center text-sm text-ns-textMuted">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
