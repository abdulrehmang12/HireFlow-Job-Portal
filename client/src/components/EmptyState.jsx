import { Inbox } from 'lucide-react';

export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <Inbox size={34} />
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
