import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './LoginPage.css';

export default function LoginPage() {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.identifier || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const user = await login(form.identifier, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
          <h1>Empowering<br />Volunteers<br />Across Gujarat</h1>
          <p>Join our network of dedicated changemakers creating lasting impact in communities across 33 districts.</p>
          <div className="login-stats">
            <div className="login-stat"><span className="stat-num">250+</span><span>Volunteers</span></div>
            <div className="login-stat"><span className="stat-num">33</span><span>Districts</span></div>
            <div className="login-stat"><span className="stat-num">500+</span><span>Events</span></div>
          </div>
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
            <h2>Welcome back</h2>
            <p>Sign in to your SFD account</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">Email or Phone Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="admin@ngo.org or 9876543210"
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="password-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Sign In →'}
            </button>
          </form>

          <div className="login-demo">
            <p className="demo-title">Demo Credentials</p>
            <div className="demo-cards">
              <div className="demo-card" onClick={() => setForm({ identifier: 'admin@ngo.org', password: 'admin123' })}>
                <span className="demo-role">Admin</span>
                <span className="demo-cred">admin@ngo.org / admin123</span>
              </div>
              <div className="demo-card" onClick={() => setForm({ identifier: 'rahul@ngo.org', password: 'volunteer123' })}>
                <span className="demo-role">Volunteer</span>
                <span className="demo-cred">rahul@ngo.org / volunteer123</span>
              </div>
            </div>
          </div>

          <p className="login-back">
            Don’t have an account? <Link to="/signup">Sign up</Link> or <Link to="/">go back home</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
