import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import RequireAdmin from "./auth/RequireAdmin";
import RequireAuth from "./auth/RequireAuth";
import CreateReportPage from "./pages/CreateReportPage";
import DashboardPage from "./pages/DashboardPage";
import AdminReportsPage from "./pages/AdminReportsPage";
import LoginPage from "./pages/LoginPage";
import ReportDetailPage from "./pages/ReportDetailPage";
import ReportsPage from "./pages/ReportsPage";
import RegisterPage from "./pages/RegisterPage";

function NotFoundPage() {
  return (
    <main className="page-state">
      <h1>Page not found</h1>
      <Link to="/">Return to AccessPulse</Link>
    </main>
  );
}

function HomePage() {
  const { user } = useAuth();

  return user?.role === "admin" ? <AdminReportsPage /> : <DashboardPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <HomePage />
          </RequireAuth>
        }
      />
      <Route
        path="/reports"
        element={
          <RequireAuth>
            <ReportsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/reports/new"
        element={
          <RequireAuth>
            <CreateReportPage />
          </RequireAuth>
        }
      />
      <Route
        path="/reports/:id"
        element={
          <RequireAuth>
            <ReportDetailPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <RequireAuth>
            <RequireAdmin>
              <AdminReportsPage />
            </RequireAdmin>
          </RequireAuth>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
