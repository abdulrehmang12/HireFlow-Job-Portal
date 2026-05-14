import { ArrowRight, Banknote, Briefcase, Clock3, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

function money(value) {
  if (!value) return null;
  return `$${Number(value).toLocaleString()}`;
}

export default function JobCard({ job }) {
  const salary =
    job.salaryMin || job.salaryMax
      ? `${money(job.salaryMin) || 'Open'} - ${money(job.salaryMax) || 'Open'}`
      : 'Salary not listed';

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="company-logo">{job.company?.slice(0, 1) || 'H'}</div>
        <div>
          <p className="eyebrow">{job.company}</p>
          <h3>{job.title}</h3>
        </div>
      </div>
      <p className="job-summary">{job.description}</p>
      <div className="meta-grid">
        <span>
          <MapPin size={15} /> {job.location || 'Flexible'}
        </span>
        <span>
          <Briefcase size={15} /> {job.type}
        </span>
        <span>
          <Clock3 size={15} /> {job.experience}
        </span>
        <span>
          <Banknote size={15} /> {salary}
        </span>
      </div>
      <div className="skill-row">
        {job.skills?.slice(0, 4).map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      <Link className="card-link" to={`/jobs/${job._id}`}>
        View role <ArrowRight size={16} />
      </Link>
    </article>
  );
}
