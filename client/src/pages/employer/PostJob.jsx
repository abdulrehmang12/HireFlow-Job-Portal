import { useMutation } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client.js';
import { useAuthStore } from '../../store/authStore.js';

const initial = {
  title: '',
  company: '',
  location: '',
  type: 'full-time',
  experience: 'mid',
  salaryMin: '',
  salaryMax: '',
  deadline: '',
  skills: '',
  requirements: '',
  description: '',
};

export default function PostJob() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...initial, company: user?.companyName || '' });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () => api.post('/jobs', form).then((res) => res.data),
    onSuccess: () => navigate('/employer'),
    onError: (err) => setError(err.response?.data?.error || 'Could not post job'),
  });

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  return (
    <div className="page narrow">
      <section className="section-heading">
        <div>
          <p className="eyebrow">Employer</p>
          <h1>Post a job</h1>
        </div>
      </section>

      <form className="panel-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>
        <div className="form-grid">
          <label>
            Job title
            <input value={form.title} onChange={(event) => update('title', event.target.value)} required />
          </label>
          <label>
            Company
            <input value={form.company} onChange={(event) => update('company', event.target.value)} required />
          </label>
          <label>
            Location
            <input value={form.location} onChange={(event) => update('location', event.target.value)} />
          </label>
          <label>
            Type
            <select value={form.type} onChange={(event) => update('type', event.target.value)}>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="remote">Remote</option>
            </select>
          </label>
          <label>
            Experience
            <select value={form.experience} onChange={(event) => update('experience', event.target.value)}>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
            </select>
          </label>
          <label>
            Deadline
            <input type="date" value={form.deadline} onChange={(event) => update('deadline', event.target.value)} />
          </label>
          <label>
            Salary min
            <input type="number" value={form.salaryMin} onChange={(event) => update('salaryMin', event.target.value)} />
          </label>
          <label>
            Salary max
            <input type="number" value={form.salaryMax} onChange={(event) => update('salaryMax', event.target.value)} />
          </label>
        </div>
        <label>
          Skills
          <input value={form.skills} onChange={(event) => update('skills', event.target.value)} placeholder="React, Node.js, MongoDB" />
        </label>
        <label>
          Requirements
          <textarea rows="4" value={form.requirements} onChange={(event) => update('requirements', event.target.value)} placeholder="Comma-separated requirements" />
        </label>
        <label>
          Description
          <textarea rows="8" value={form.description} onChange={(event) => update('description', event.target.value)} required />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="button primary" type="submit" disabled={mutation.isPending}>
          <Save size={16} /> {mutation.isPending ? 'Publishing...' : 'Publish job'}
        </button>
      </form>
    </div>
  );
}
