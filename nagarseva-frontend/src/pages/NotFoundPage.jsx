import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ns-bgAlt px-4">
      <div className="ns-card w-full max-w-md text-center">
        <h2 className="font-display text-4xl font-bold">404</h2>
        <p className="mt-2 text-sm text-ns-textMuted">Page not found</p>
        <Link to="/" className="ns-btn-primary mt-5">
          Go Home
        </Link>
      </div>
    </div>
  );
}
