import { ExternalLink, Mail, UserRoundCheck } from 'lucide-react';
import { useState } from 'react';
import { uploadUrl } from '../api/client.js';
import StatusBadge from './StatusBadge.jsx';

export default function ApplicantCard({ application, stages, onMove }) {
  const [notes, setNotes] = useState(application.employerNotes || '');
  const applicant = application.applicant;

  return (
    <article className="applicant-card">
      <div className="applicant-header">
        <div className="avatar">{applicant?.name?.slice(0, 1) || 'A'}</div>
        <div>
          <h4>{applicant?.name}</h4>
          <a href={`mailto:${applicant?.email}`}>
            <Mail size={14} /> {applicant?.email}
          </a>
        </div>
      </div>
      <p>{applicant?.bio || 'No bio added yet.'}</p>
      <div className="skill-row compact">
        {applicant?.skills?.slice(0, 4).map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      <div className="applicant-actions">
        <StatusBadge status={application.status} />
        <a className="icon-link" href={uploadUrl(application.resumeUrl)} target="_blank" rel="noreferrer">
          Resume <ExternalLink size={14} />
        </a>
      </div>
      <textarea
        rows="3"
        placeholder="Employer notes"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />
      <label className="select-label">
        <UserRoundCheck size={15} /> Move candidate
        <select value={application.status} onChange={(event) => onMove(application._id, event.target.value, notes)}>
          {stages.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
