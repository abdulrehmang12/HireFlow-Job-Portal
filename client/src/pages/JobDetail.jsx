import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Banknote, Briefcase, CalendarClock, Heart, MapPin, Send } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import ApplyModal from '../components/ApplyModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuthStore } from '../store/authStore.js';

function money(value) {
  return value ? `$${Number(value).toLocaleString()}` : 'Open';
}

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [applyOpen, setApplyOpen] = useState(false);

  const { data: job, isLoading, isError } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get(`/jobs/${id}`).then((res) => res.data),
    enabled: !id?.startsWith('demo-'),
  });

  const saveMutation = useMutation({
    mutationFn: () => api.post(`/auth/saved-jobs/${id}`).then((res) => res.data),
  });

  if (id?.startsWith('demo-')) {
    return (
      <div className="page narrow">
        <EmptyState
          title="Demo listing"
          message="Start the API and seed the database to open full job detail pages."
          action={<Link className="button primary" to="/">Back to jobs</Link>}
        />
      </div>
    );
  }

  if (isLoading) return <div className="page">Loading job...</div>;
  if (isError || !job) {
    return (
      <div className="page narrow">
        <EmptyState title="Job not found" message="This role may have closed or been removed." />
      </div>
    );
  }

  return (
    <div className="page narrow">
      <button className="button ghost" type="button" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <section className="detail-hero">
        <div className="company-logo large">{job.company?.slice(0, 1)}</div>
        <div>
          <p className="eyebrow">{job.company}</p>
          <h1>{job.title}</h1>
          <div className="detail-meta">
            <span>
              <MapPin size={16} /> {job.location || 'Flexible'}
            </span>
            <span>
              <Briefcase size={16} /> {job.type}
            </span>
            <span>
              <Banknote size={16} /> {money(job.salaryMin)} - {money(job.salaryMax)}
            </span>
            <span>
              <CalendarClock size={16} /> {job.deadline ? new Date(job.deadline).toLocaleDateString() : 'Open deadline'}
            </span>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <article className="detail-content">
          <h2>About the role</h2>
          <p>{job.description}</p>
          <h2>Requirements</h2>
          <ul className="check-list">
            {job.requirements?.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2>Skills</h2>
          <div className="skill-row">
            {job.skills?.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </article>

        <aside className="apply-panel">
          <h3>Ready to apply?</h3>
          <p>Submit your resume and track the status from your applications dashboard.</p>
          {user?.role === 'seeker' ? (
            <button className="button primary wide" type="button" onClick={() => setApplyOpen(true)}>
              <Send size={16} /> Apply now
            </button>
          ) : (
            <Link className="button primary wide" to="/login">
              Sign in as seeker
            </Link>
          )}
          {user?.role === 'seeker' && (
            <button className="button ghost wide" type="button" onClick={() => saveMutation.mutate()}>
              <Heart size={16} /> {saveMutation.data?.saved ? 'Saved' : 'Save job'}
            </button>
          )}
        </aside>
      </div>

      {applyOpen && (
        <ApplyModal
          jobId={job._id}
          onClose={() => setApplyOpen(false)}
          onApplied={() => queryClient.invalidateQueries({ queryKey: ['my-applications'] })}
        />
      )}
    </div>
  );
}
