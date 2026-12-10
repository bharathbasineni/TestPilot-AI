const BADGE_CLASS_MAP = {
  Passed: 'badge-success',
  Active: 'badge-success',
  Resolved: 'badge-success',
  Completed: 'badge-blue',
  'In Progress': 'badge-blue',
  Failed: 'badge-danger',
  Critical: 'badge-danger',
  Open: 'badge-danger',
  Blocked: 'badge-warning',
  High: 'badge-warning',
  'On Hold': 'badge-warning',
  Medium: 'badge-violet',
  Low: 'badge-neutral',
  'Not Run': 'badge-neutral',
  Closed: 'badge-neutral',
};

export default function StatusBadge({ value }) {
  const variant = BADGE_CLASS_MAP[value] || 'badge-neutral';
  return <span className={`badge ${variant}`}>{value}</span>;
}
