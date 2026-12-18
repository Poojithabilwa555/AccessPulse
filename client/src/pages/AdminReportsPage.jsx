import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getReports, updateReportStatus } from "../api/reports";
import AppLayout from "../components/AppLayout";
import StatusBadge from "../components/StatusBadge";

const STATUSES = ["pending", "in-progress", "resolved", "rejected"];
const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

export default function AdminReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const items = await getReports(token);
      setReports(items);
      setSelectedStatuses(
        Object.fromEntries(items.map((report) => [report._id, report.status])),
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function saveStatus(report) {
    const newStatus = selectedStatuses[report._id];
    if (!newStatus || newStatus === report.status) return;

    setError("");
    setNotice("");
    setSavingId(report._id);
    try {
      const updated = await updateReportStatus(token, report._id, newStatus);
      setReports((current) =>
        current.map((item) => item._id === updated._id ? updated : item),
      );
      setSelectedStatuses((current) => ({ ...current, [updated._id]: updated.status }));
      setNotice(`“${updated.title}” is now ${STATUS_LABELS[updated.status]}.`);
    } catch (requestError) {
      setError(requestError.message || "Unable to update report status.");
      setSelectedStatuses((current) => ({ ...current, [report._id]: report.status }));
    } finally {
      setSavingId("");
    }
  }

  return (
    <AppLayout>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>Report management</h1>
          <p className="muted">Review community reports and keep their status up to date.</p>
        </div>
        <button className="button button-quiet" onClick={loadReports} disabled={loading}>
          Refresh
        </button>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      {loading && <p className="loading-message" role="status">Loading reports…</p>}
      {!loading && !error && reports.length === 0 && (
        <div className="empty-state">
          <h2>No reports to review</h2>
          <p>New community reports will appear here.</p>
        </div>
      )}
      {!loading && reports.length > 0 && (
        <div className="admin-report-list">
          {reports.map((report) => (
            <article className="admin-report-card" key={report._id}>
              <div className="admin-report-info">
                <div className="report-card-meta">
                  <span>{report.category}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={report.createdAt}>
                    {new Date(report.createdAt).toLocaleDateString()}
                  </time>
                </div>
                <h2><Link to={`/reports/${report._id}`}>{report.title}</Link></h2>
                <p>{report.description}</p>
                <span className="reporter-name">
                  Reported by {report.reportedBy?.name || "Unknown reporter"}
                </span>
              </div>
              <div className="admin-status-controls">
                <StatusBadge status={report.status} />
                <label className="field">
                  <span className="visually-hidden">Update status for {report.title}</span>
                  <select
                    value={selectedStatuses[report._id] || report.status}
                    onChange={(event) =>
                      setSelectedStatuses((current) => ({
                        ...current,
                        [report._id]: event.target.value,
                      }))
                    }
                    disabled={savingId === report._id}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                    ))}
                  </select>
                </label>
                <button
                  className="button button-primary"
                  onClick={() => saveStatus(report)}
                  disabled={
                    savingId === report._id ||
                    selectedStatuses[report._id] === report.status
                  }
                >
                  {savingId === report._id ? "Saving…" : "Update"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
