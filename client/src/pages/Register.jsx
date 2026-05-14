import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuthStore } from '../store/authStore.js';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'seeker',
    companyName: '',
    website: '',
    skills: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      setAuth(data.user, data.token);
      navigate(data.user.role === 'employer' ? '/employer' : '/applications');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create account');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card wide-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Create account</p>
        <h1>Join as a seeker or employer</h1>
        <div className="role-toggle">
          <button className={form.role === 'seeker' ? 'active' : ''} type="button" onClick={() => update('role', 'seeker')}>
            Job seeker
          </button>
          <button className={form.role === 'employer' ? 'active' : ''} type="button" onClick={() => update('role', 'employer')}>
            Employer
          </button>
        </div>
        <div className="form-grid">
          <label>
            Name
            <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} minLength="6" required />
          </label>
          {form.role === 'employer' ? (
            <>
              <label>
                Company
                <input value={form.companyName} onChange={(event) => update('companyName', event.target.value)} />
              </label>
              <label>
                Website
                <input value={form.website} onChange={(event) => update('website', event.target.value)} />
              </label>
            </>
          ) : (
            <label>
              Skills
              <input value={form.skills} onChange={(event) => update('skills', event.target.value)} placeholder="React, Node.js, MongoDB" />
            </label>
          )}
        </div>
        <label>
          Bio
          <textarea rows="4" value={form.bio} onChange={(event) => update('bio', event.target.value)} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="button primary wide" type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create account'}
        </button>
        <p className="switch-auth">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
