import { useQuery } from '@tanstack/react-query';
import api from '../../api/client.js';
import EmptyState from '../../components/EmptyState.jsx';
import JobCard from '../../components/JobCard.jsx';

export default function SavedJobs() {
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['saved-jobs'],
    queryFn: () => api.get('/auth/saved-jobs').then((res) => res.data),
  });

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Candidate workspace</p>
          <h1>Saved jobs</h1>
        </div>
      </section>
      {isLoading ? (
        <p>Loading saved jobs...</p>
      ) : jobs.length ? (
        <div className="job-grid">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      ) : (
        <EmptyState title="Nothing saved yet" message="Save promising roles from the job detail page." />
      )}
    </div>
  );
}
