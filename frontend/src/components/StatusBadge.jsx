const MAP = {
  pending: ['Pending approval', 'badge-pending'],
  approved: ['Verified', 'badge-approved'],
  rejected: ['Rejected', 'badge-rejected'],
};

export default function StatusBadge({ status }) {
  const item = MAP[status];
  if (!item) return null;
  return <span className={`badge ${item[1]}`}>{item[0]}</span>;
}