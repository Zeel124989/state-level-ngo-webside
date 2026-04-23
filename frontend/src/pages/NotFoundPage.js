import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 24, textAlign: 'center' }}>
      <div style={{ fontSize: '6rem' }}>🌿</div>
      <h1 style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--primary-dark)' }}>404</h1>
      <h2 style={{ color: 'var(--text-secondary)' }}>Page not found</h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: 360 }}>The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>← Back to Home</Link>
    </div>
  );
}
