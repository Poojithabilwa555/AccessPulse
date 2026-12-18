import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getReports } from "../api/reports";
import AppLayout from "../components/AppLayout";
import ReportCard from "../components/ReportCard";

export default function ReportsPage() {
  const { token } = useAuth();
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

  return (
    <AppLayout>
      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h1>My reports</h1>
          <p className="muted">Follow the progress of the issues you’ve reported.</p>
        </div>
        <Link className="button button-primary" to="/reports/new">Create a report</Link>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <p className="loading-message" role="status">Loading your reports…</p>}
      {!loading && !error && reports.length === 0 && (
        <div className="empty-state">
          <h2>No reports yet</h2>
          <p>Report an accessibility issue to help make your community more inclusive.</p>
          <Link className="button button-primary" to="/reports/new">Create a report</Link>
        </div>
      )}
      {!loading && !error && reports.length > 0 && (
        <div className="report-list">
          {reports.map((report) => <ReportCard key={report._id} report={report} />)}
        </div>
      )}
    </AppLayout>
  );
}
