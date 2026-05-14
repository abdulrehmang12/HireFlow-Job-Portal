import { Upload, X } from 'lucide-react';
import { useState } from 'react';
import api from '../api/client.js';

export default function ApplyModal({ jobId, onClose, onApplied }) {
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const form = new FormData();
    form.append('resume', resume);
    form.append('coverLetter', coverLetter);

    try {
      await api.post(`/applications/${jobId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onApplied?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit application');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="modal" onSubmit={handleSubmit}>
        <button className="icon-button close" type="button" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h2>Apply for this role</h2>
        <p>Upload a PDF resume and add a short note for the hiring team.</p>
        <textarea
          rows="6"
          placeholder="Cover letter (optional)"
          value={coverLetter}
          onChange={(event) => setCoverLetter(event.target.value)}
        />
        <label className="file-drop">
          <Upload size={20} />
          <span>{resume ? resume.name : 'Choose PDF resume'}</span>
          <input type="file" accept="application/pdf,.pdf" onChange={(event) => setResume(event.target.files?.[0])} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="button primary wide" type="submit" disabled={!resume || loading}>
          {loading ? 'Submitting...' : 'Submit application'}
        </button>
      </form>
    </div>
  );
}
