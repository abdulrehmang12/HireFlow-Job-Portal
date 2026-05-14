import clsx from 'clsx';

const labels = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interviewed: 'Interviewed',
  offered: 'Offered',
  rejected: 'Rejected',
};

export default function StatusBadge({ status }) {
  return <span className={clsx('status-badge', status)}>{labels[status] || status}</span>;
}
