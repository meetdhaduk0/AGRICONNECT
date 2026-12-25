const MAP = {
  pending: ['Pending approval', 'badge-pending'],
  approved: ['Verified', 'badge-approved'],
  rejected: ['Rejected', 'badge-rejected'],
  // Products
  active: ['In stock', 'badge-approved'],
  low: ['Low stock', 'badge-pending'],
  soldout: ['Out of stock', 'badge-rejected'],
  paused: ['Paused', 'badge-paused'],
};

export default function StatusBadge({ status }) {
  const item = MAP[status];
  if (!item) return null;
  return <span className={`badge ${item[1]}`}>{item[0]}</span>;
}