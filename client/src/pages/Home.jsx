import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Building2, FileCheck2, SearchCheck } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';
import FilterBar from '../components/FilterBar.jsx';
import JobCard from '../components/JobCard.jsx';
import { useAuthStore } from '../store/authStore.js';

const starterJobs = [
  {
    _id: 'demo-frontend',
    title: 'Frontend Engineer',
    company: 'Northstar Labs',
    location: 'Remote',
    type: 'remote',
    experience: 'mid',
    salaryMin: 75000,
    salaryMax: 115000,
    description: 'Build polished React dashboards for hiring teams and fast-moving product organizations.',
    skills: ['React', 'UX', 'React Query', 'CSS'],
  },
  {
    _id: 'demo-backend',
    title: 'Backend API Engineer',
    company: 'OrbitPay',
    location: 'Lahore, PK',
    type: 'full-time',
    experience: 'senior',
    salaryMin: 90000,
    salaryMax: 145000,
    description: 'Own Express and MongoDB services for applicant tracking, search, notifications, and analytics.',
    skills: ['Node.js', 'MongoDB', 'JWT', 'Express'],
  },
  {
    _id: 'demo-designer',
    title: 'Product Designer',
    company: 'SignalDesk',
    location: 'Karachi, PK',
    type: 'contract',
    experience: 'mid',
    salaryMin: 60000,
    salaryMax: 95000,
    description: 'Design dense SaaS workflows, candidate pipelines, employer reports, and collaboration surfaces.',
    skills: ['Figma', 'Research', 'Systems', 'SaaS'],
  },
];

export default function Home() {
  const [filters, setFilters] = useState({ search: '', type: '', experience: '', location: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const jobsQuery = useQuery({
    queryKey: ['jobs', filters, page],
    queryFn: () => api.get('/jobs', { params: { ...filters, page } }).then((res) => res.data),
  });

  const statsQuery = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => api.get('/stats/public').then((res) => res.data),
  });

  const jobs = jobsQuery.data?.jobs || (jobsQuery.isError ? starterJobs : []);
  const pages = jobsQuery.data?.pages || 1;
  const stats = useMemo(
    () => statsQuery.data || { openJobs: jobs.length, companies: 18, applications: 240 },
    [statsQuery.data, jobs.length]
  );

  function focusSearch() {
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => searchInputRef.current?.focus(), 250);
  }

  function openApplyStart() {
    const firstJob = jobs[0];
    if (firstJob?._id) navigate(`/jobs/${firstJob._id}`);
  }

  function openTracker() {
    if (user?.role === 'seeker') {
      navigate('/applications');
      return;
    }
    if (user?.role === 'employer') {
      navigate('/employer');
      return;
    }
    navigate('/login');
  }

  return (
    <div className="page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Portfolio-grade MERN job platform</p>
          <h1>Find roles, manage applicants, and track every hiring stage.</h1>
          <p>
            HireFlow combines a public job board with employer dashboards, resume intake, saved jobs,
            and a kanban-style applicant pipeline.
          </p>
        </div>
        <div className="hero-panel" aria-label="Hiring activity snapshot">
          <div>
            <span>Open roles</span>
            <strong>{stats.openJobs}</strong>
          </div>
          <div>
            <span>Companies</span>
            <strong>{stats.companies}</strong>
          </div>
          <div>
            <span>Applications</span>
            <strong>{stats.applications}</strong>
          </div>
        </div>
      </section>

      <section className="section-heading">
        <div>
          <p className="eyebrow">Browse opportunities</p>
          <h2>Curated roles for product-minded teams</h2>
        </div>
        <div className="trust-row">
          <button type="button" onClick={focusSearch} aria-label="Focus job search">
            <SearchCheck size={16} /> Search
          </button>
          <button type="button" onClick={openApplyStart} disabled={!jobs.length} aria-label="Open a job to apply">
            <FileCheck2 size={16} /> Apply
          </button>
          <button type="button" onClick={openTracker} aria-label="Track applications or employer dashboard">
            <Building2 size={16} /> Track
          </button>
        </div>
      </section>

      <FilterBar
        searchInputRef={searchInputRef}
        filters={filters}
        onChange={(nextFilters) => {
          setFilters(nextFilters);
          setPage(1);
        }}
      />

      {jobsQuery.isError && (
        <div className="notice">API is offline, so the homepage is showing demo listings. Start MongoDB and the server for live data.</div>
      )}

      {jobs.length ? (
        <div className="job-grid">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      ) : (
        <EmptyState title="No jobs found" message="Try a different keyword, level, or location." />
      )}

      <div className="pagination">
        <button className="button ghost" type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
          <ArrowLeft size={16} /> Previous
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button className="button ghost" type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>
          Next <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
