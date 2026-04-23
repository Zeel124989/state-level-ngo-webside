import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GUJARAT_DISTRICTS, DISTRICT_TALUKAS } from '../utils/constants';
import toast from 'react-hot-toast';
import './LoginPage.css';

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    district: '',
    taluka: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const talukas = useMemo(() => DISTRICT_TALUKAS[form.district] || [], [form.district]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.password || !form.confirmPassword || !form.district || !form.taluka) {
      return toast.error('Please fill all required fields');
    }
    if (!form.email && !form.phone) {
      return toast.error('Please provide an email or phone number');
    }
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        password: form.password,
        district: form.district,
        taluka: form.taluka,
      });
      toast.success(`Welcome, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <Link to="/" className="login-logo">
            <div className="login-logo-icon">🌿</div>
            <span>SFD</span>
          </Link>
        </div>
        <div className="login-hero-text">
          <h1>Become a Volunteer<br />for Gujarat</h1>
          <p>Sign up and join our community of changemakers supporting local events, education, health, and environment.</p>
        </div>
        <div className="login-pattern" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="pattern-dot" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-wrap">
          <div className="login-form-header">
            <h2>Create your account</h2>
            <p>Register as a volunteer and start joining events today.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">District</label>
              <select
                className="form-input"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value, taluka: '' })}
              >
                <option value="">Select district</option>
                {GUJARAT_DISTRICTS.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Taluka</label>
              {talukas.length > 0 ? (
                <select
                  className="form-input"
                  value={form.taluka}
                  onChange={(e) => setForm({ ...form, taluka: e.target.value })}
                >
                  <option value="">Select taluka</option>
                  {talukas.map((taluka) => (
                    <option key={taluka} value={taluka}>{taluka}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="form-input"
                  placeholder="Taluka"
                  value={form.taluka}
                  onChange={(e) => setForm({ ...form, taluka: e.target.value })}
                />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Create a password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="new-password"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Create account →'}
            </button>
          </form>

          <p className="login-back">
            Already have an account? <Link to="/login">Sign in</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
