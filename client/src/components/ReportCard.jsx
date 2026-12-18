import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

const CATEGORY_LABELS = {
  accessibility: "Accessibility",
  infrastructure: "Infrastructure",
  safety: "Safety",
  other: "Other",
};

export default function ReportCard({ report }) {
  const id = report._id || report.id;

  return (
    <article className="report-card">
      <div className="report-card-main">
        <div className="report-card-meta">
          <span>{CATEGORY_LABELS[report.category] || report.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={report.createdAt}>
            {new Date(report.createdAt).toLocaleDateString()}
          </time>
        </div>
        <h2><Link to={`/reports/${id}`}>{report.title}</Link></h2>
        <p>{report.description}</p>
        {report.location?.address && (
          <span className="report-location">{report.location.address}</span>
        )}
      </div>
      <StatusBadge status={report.status} />
    </article>
  );
}
