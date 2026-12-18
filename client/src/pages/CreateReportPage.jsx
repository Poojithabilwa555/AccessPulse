import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { createReport } from "../api/reports";
import AppLayout from "../components/AppLayout";

export default function CreateReportPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "accessibility",
    address: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const report = {
      title: form.title,
      description: form.description,
      category: form.category,
    };
    if (form.address.trim()) report.location = { address: form.address.trim() };

    try {
      const created = await createReport(token, report);
      navigate(`/reports/${created._id}`, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to create the report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppLayout>
      <section className="page-heading">
        <div>
          <p className="eyebrow">HELP IMPROVE YOUR COMMUNITY</p>
          <h1>Create a report</h1>
          <p className="muted">Describe an access issue so it can be reviewed and addressed.</p>
        </div>
      </section>
      <form className="report-form" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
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
          <select name="category" value={form.category} onChange={updateField} required>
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
          <small>Include enough detail to help someone understand the issue.</small>
        </label>
        <label className="field">
          <span>Location (optional)</span>
          <input
            name="address"
            value={form.address}
            onChange={updateField}
            maxLength={300}
            placeholder="Street, building, or nearby landmark"
          />
        </label>
        <div className="form-actions">
          <Link className="button button-quiet" to="/reports">Cancel</Link>
          <button className="button button-primary" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit report"}
          </button>
        </div>
      </form>
    </AppLayout>
  );
}
