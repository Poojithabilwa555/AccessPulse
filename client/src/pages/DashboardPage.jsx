import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AppLayout from "../components/AppLayout";
import ReportCard from "../components/ReportCard";
import { getReports } from "../api/reports";

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getReports(token)
      .then((items) => {
        if (active) setReports(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load your reports.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const openCount = reports.filter(
    (report) => report.status === "pending" || report.status === "in-progress",
  ).length;
  const resolvedCount = reports.filter((report) => report.status === "resolved").length;

  return (
    <AppLayout>
      <section className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Good to see you, {user.name}</h1>
          <p className="muted">Track the accessibility issues you’ve reported.</p>
        </div>
        <Link className="button button-primary" to="/reports/new">Create a report</Link>
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}
      {!error && loading && <p className="loading-message" role="status">Loading your reports…</p>}
      {!error && !loading && (
        <>
          <section className="summary-grid" aria-label="Report summary">
            <div className="summary-card">
              <span>Total reports</span>
              <strong>{reports.length}</strong>
            </div>
            <div className="summary-card">
              <span>Open reports</span>
              <strong>{openCount}</strong>
            </div>
            <div className="summary-card">
              <span>Resolved</span>
              <strong>{resolvedCount}</strong>
            </div>
          </section>

          <section className="section-heading">
            <div>
              <h2>Recent reports</h2>
              <p className="muted">Your latest submissions and their current status.</p>
            </div>
            <Link to="/reports">View all reports</Link>
          </section>

          {reports.length === 0 ? (
            <div className="empty-state">
              <h2>Your reports will appear here</h2>
              <p>Start by sharing an accessibility issue in your community.</p>
              <Link className="button button-primary" to="/reports/new">Create your first report</Link>
            </div>
          ) : (
            <div className="report-list">
              {reports.slice(0, 3).map((report) => (
                <ReportCard key={report._id} report={report} />
              ))}
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
