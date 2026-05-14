import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client.js';
import ApplicantCard from '../../components/ApplicantCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const stages = ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected'];

export default function Applicants() {
  const { jobId } = useParams();
  const queryClient = useQueryClient();
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['applicants', jobId],
    queryFn: () => api.get(`/applications/job/${jobId}`).then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: ({ appId, status, notes }) => api.patch(`/applications/${appId}/status`, { status, notes }).then((res) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applicants', jobId] }),
  });

  const grouped = stages.reduce((acc, stage) => {
    acc[stage] = applications.filter((application) => application.status === stage);
    return acc;
  }, {});

  return (
    <div className="page">
      <Link className="button ghost" to="/employer">
        <ArrowLeft size={16} /> Dashboard
      </Link>
      <section className="section-heading">
        <div>
          <p className="eyebrow">Applicant pipeline</p>
          <h1>{applications[0]?.job?.title || 'Applications'}</h1>
        </div>
      </section>

      {isLoading ? (
        <p>Loading applicants...</p>
      ) : applications.length ? (
        <div className="pipeline">
          {stages.map((stage) => (
            <section className="pipeline-column" key={stage}>
              <header>
                <h3>{stage}</h3>
                <span>{grouped[stage].length}</span>
              </header>
              {grouped[stage].map((application) => (
                <ApplicantCard
                  key={application._id}
                  application={application}
                  stages={stages}
                  onMove={(appId, status, notes) => mutation.mutate({ appId, status, notes })}
                />
              ))}
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="No applicants yet" message="Applications will appear here as candidates apply." />
      )}
    </div>
  );
}
