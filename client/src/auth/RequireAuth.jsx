import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireAuth({ children }) {
  const { user, loading, sessionError, retrySessionCheck } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="page-state" role="status">Checking your session…</main>;
  }

  if (sessionError) {
    return (
      <main className="page-state">
        <p role="alert">{sessionError}</p>
        <button className="button button-primary" onClick={retrySessionCheck}>
          Try again
        </button>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
