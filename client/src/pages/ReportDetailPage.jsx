import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getReport, getReportHistory, updateReport } from "../api/reports";
import AppLayout from "../components/AppLayout";
import StatusBadge from "../components/StatusBadge";

const CATEGORIES = {
  accessibility: "Accessibility",
  infrastructure: "Infrastructure",
  safety: "Safety",
  other: "Other",
};

export default function ReportDetailPage() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getReport(token, id)
      .then((item) => {
        if (!active) return;
        setReport(item);
        setForm({
          title: item.title,
          description: item.description,
          category: item.category,
        });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load this report.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, token]);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    setHistoryError("");
    getReportHistory(token, id)
      .then((items) => {
        if (active) setHistory(items);
      })
      .catch((requestError) => {
        if (active) {
          setHistoryError(
            requestError.message || "Unable to load status history.",
          );
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token]);

  const ownerId = report?.reportedBy?._id || report?.reportedBy;
  const isOwner = ownerId?.toString() === user.id?.toString();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const updated = await updateReport(token, id, form);
      setReport((current) => ({ ...current, ...updated }));
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message || "Unable to update this report.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout>
      <div className="back-link"><Link to="/reports">← Back to my reports</Link></div>
      {loading && <p className="loading-message" role="status">Loading report…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && report && (
        <article className="detail-card">
          <div className="detail-topline">
            <span className="eyebrow">{CATEGORIES[report.category] || report.category}</span>
            <StatusBadge status={report.status} />
          </div>
          {editing ? (
            <form className="report-form detail-form" onSubmit={handleSave}>
              <label className="field">
                <span>Report title</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  minLength={3}
                  maxLength={150}
                  required
                />
              </label>
              <label className="field">
                <span>Category</span>
                <select name="category" value={form.category} onChange={updateField}>
                  <option value="accessibility">Accessibility</option>
                  <option value="infrastructure">Infrastructure</option>
                  <option value="safety">Safety</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="field">
                <span>Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  minLength={10}
                  maxLength={5000}
                  rows={7}
                  required
                />
              </label>
              <div className="form-actions">
                <button
                  type="button"
                  className="button button-quiet"
                  onClick={() => {
                    setForm({
                      title: report.title,
                      description: report.description,
                      category: report.category,
                    });
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
                <button className="button button-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1>{report.title}</h1>
              <p className="detail-description">{report.description}</p>
              {report.location?.address && (
                <p className="detail-location"><strong>Location:</strong> {report.location.address}</p>
              )}
              <dl className="detail-meta">
                <div>
                  <dt>Submitted</dt>
                  <dd>{new Date(report.createdAt).toLocaleString()}</dd>
                </div>
                <div>
                  <dt>Last updated</dt>
                  <dd>{new Date(report.updatedAt).toLocaleString()}</dd>
                </div>
              </dl>
              {isOwner && (
                <button className="button button-primary" onClick={() => setEditing(true)}>
                  Edit report
                </button>
              )}
            </>
          )}
          <section className="status-history" aria-labelledby="history-heading">
            <div className="section-heading">
              <div>
                <h2 id="history-heading">Status history</h2>
                <p className="muted">Updates made to this report.</p>
              </div>
            </div>
            {historyLoading && (
              <p className="loading-message" role="status">Loading status history…</p>
            )}
            {historyError && <p className="form-error" role="alert">{historyError}</p>}
            {!historyLoading && !historyError && history.length === 0 && (
              <p className="history-empty">No status updates have been recorded.</p>
            )}
            {!historyLoading && !historyError && history.length > 0 && (
              <ol className="history-list">
                {history.map((event) => (
                  <li className="history-event" key={event._id}>
                    <div className="history-event-header">
                      <div className="history-transition">
                        {event.previousStatus ? (
                          <StatusBadge status={event.previousStatus} />
                        ) : (
                          <span className="history-start">Created</span>
                        )}
                        <span className="history-arrow" aria-hidden="true">→</span>
                        <StatusBadge status={event.newStatus} />
                      </div>
                      <time dateTime={event.createdAt}>
                        {new Date(event.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <p className="history-changer">
                      Updated by {event.changedBy?.name || "A team member"}
                    </p>
                    {event.note && <p className="history-note">{event.note}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </article>
      )}
    </AppLayout>
  );
}
