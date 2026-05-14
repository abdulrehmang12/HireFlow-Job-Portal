import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import api, { uploadUrl } from '../../api/client.js';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function MyApplications() {
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: () => api.get('/applications/mine').then((res) => res.data),
  });

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Candidate workspace</p>
          <h1>My applications</h1>
        </div>
      </section>

      {isLoading ? (
        <p>Loading applications...</p>
      ) : applications.length ? (
        <div className="application-list">
          {applications.map((application) => (
            <article className="application-row" key={application._id}>
              <div>
                <h3>{application.job?.title}</h3>
                <p>{application.job?.company} · {application.job?.location || 'Flexible'}</p>
              </div>
              <StatusBadge status={application.status} />
              <span>{new Date(application.createdAt).toLocaleDateString()}</span>
              <a className="icon-link" href={uploadUrl(application.resumeUrl)} target="_blank" rel="noreferrer">
                Resume <ExternalLink size={14} />
              </a>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No applications yet" message="Apply to a role and track every hiring update here." />
      )}
    </div>
  );
}
