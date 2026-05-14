import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Eye, Plus, Power, Trash2, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import EmptyState from '../../components/EmptyState.jsx';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: () => api.get('/jobs/employer/mine').then((res) => res.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }) => api.patch(`/jobs/${id}`, body).then((res) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employer-jobs'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/jobs/${id}`).then((res) => res.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employer-jobs'] }),
  });

  const totals = jobs.reduce(
    (acc, job) => {
      acc.views += job.views || 0;
      acc.applications += job.applications?.total || 0;
      acc.active += job.isActive ? 1 : 0;
      return acc;
    },
    { views: 0, applications: 0, active: 0 }
  );

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Employer workspace</p>
          <h1>Dashboard</h1>
        </div>
        <Link className="button primary" to="/employer/jobs/new">
          <Plus size={16} /> Post job
        </Link>
      </section>

      <div className="stat-grid">
        <div className="stat-card">
          <Power size={20} />
          <span>Active roles</span>
          <strong>{totals.active}</strong>
        </div>
        <div className="stat-card">
          <UsersRound size={20} />
          <span>Applications</span>
          <strong>{totals.applications}</strong>
        </div>
        <div className="stat-card">
          <Eye size={20} />
          <span>Job views</span>
          <strong>{totals.views}</strong>
        </div>
      </div>

      {isLoading ? (
        <p>Loading jobs...</p>
      ) : jobs.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Status</th>
                <th>Applicants</th>
                <th>Views</th>
                <th>Deadline</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td>
                    <strong>{job.title}</strong>
                    <span>{job.location || 'Flexible'} · {job.type}</span>
                  </td>
                  <td>
                    <span className={job.isActive ? 'active-dot' : 'closed-dot'}>{job.isActive ? 'Active' : 'Closed'}</span>
                  </td>
                  <td>{job.applications?.total || 0}</td>
                  <td>{job.views || 0}</td>
                  <td>{job.deadline ? new Date(job.deadline).toLocaleDateString() : 'Open'}</td>
                  <td className="row-actions">
                    <Link className="icon-button" to={`/employer/jobs/${job._id}/applicants`} aria-label="View applicants">
                      <BarChart3 size={17} />
                    </Link>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => updateMutation.mutate({ id: job._id, body: { isActive: !job.isActive } })}
                      aria-label="Toggle status"
                    >
                      <Power size={17} />
                    </button>
                    <button className="icon-button danger" type="button" onClick={() => deleteMutation.mutate(job._id)} aria-label="Delete job">
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No roles posted"
          message="Create your first job to start collecting applications."
          action={<Link className="button primary" to="/employer/jobs/new">Post a job</Link>}
        />
      )}
    </div>
  );
}
