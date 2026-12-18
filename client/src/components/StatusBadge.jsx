const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}
