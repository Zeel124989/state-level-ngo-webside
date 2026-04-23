import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventAPI } from '../utils/api';
import { format } from 'date-fns';
import { STATUS_COLORS } from '../utils/constants';
import EventForm from '../components/volunteer/EventForm';
import toast from 'react-hot-toast';
import './VolunteerDashboard.css';

function DashboardHome() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data } = await eventAPI.getMy();
      setEvents(data.data);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, []);

  const stats = {
    total: events.length,
    approved: events.filter(e => e.status === 'approved').length,
    pending: events.filter(e => e.status === 'pending').length,
    rejected: events.filter(e => e.status === 'rejected').length,
  };

  return (
    <div className="vol-home">
      <div className="vol-banner">
        <div className="vol-banner-avatar">{user.name[0]}</div>
        <div className="vol-banner-info">
          <h2>{user.name}</h2>
          <div className="vol-banner-meta">
            <span className="badge badge-admin">ID: {user.volunteerId}</span>
            <span>📍 {user.taluka}, {user.district}</span>
            {user.email && <span>✉️ {user.email}</span>}
          </div>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm(true)}>+ Upload Event</button>
      </div>

      <div className="vol-stats grid-4">
        {[
          { label: 'Total Events', value: stats.total, icon: '📋', color: '#001122' },
          { label: 'Approved', value: stats.approved, icon: '✅', color: '#16a34a' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: '#d97706' },
          { label: 'Rejected', value: stats.rejected, icon: '❌', color: '#dc2626' },
        ].map(s => (
          <div key={s.label} className="vol-stat-card card">
            <div className="vol-stat-icon" style={{ background: s.color + '15', color: s.color }}>{s.icon}</div>
            <div className="vol-stat-num" style={{ color: s.color }}>{s.value}</div>
            <div className="vol-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <h3>Upload New Event</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <EventForm onSuccess={() => { setShowForm(false); fetchEvents(); }} onCancel={() => setShowForm(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="vol-events-section">
        <div className="vol-events-header">
          <h3>My Events</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ New Event</button>
        </div>

        {loading ? (
          <div className="loading-rows">{[1,2,3].map(i => <div key={i} className="loading-row" />)}</div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No events yet</h3>
            <p>Upload your first event to get started!</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowForm(true)}>Upload Event</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Event</th><th>Location</th><th>Date</th><th>Status</th><th>Platforms</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => {
                  const sc = STATUS_COLORS[event.status];
                  return (
                    <tr key={event._id}>
                      <td>
                        <div className="event-row-title">{event.title}</div>
                        {event.isHighlighted && <span className="badge" style={{ background: '#FFF8E1', color: '#B45309', fontSize: '0.7rem', marginTop: 4 }}>⭐ Featured</span>}
                      </td>
                      <td className="text-muted">{event.location?.taluka}, {event.location?.district}</td>
                      <td className="text-muted">{format(new Date(event.date), 'dd MMM yyyy')}</td>
                      <td>
                        <span className={`badge badge-${event.status}`}>{sc?.label}</span>
                        {event.status === 'rejected' && event.rejectionReason && (
                          <div className="rejection-reason">"{event.rejectionReason}"</div>
                        )}
                      </td>
                      <td>
                        <div className="platform-tags">
                          {(event.platforms || []).map(p => <span key={p} className="platform-tag">{p}</span>)}
                        </div>
                      </td>
                      <td className="text-muted">{format(new Date(event.createdAt), 'dd MMM')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function VolProfile() {
  const { user } = useAuth();
  return (
    <div className="profile-page">
      <div className="card" style={{ padding: 32, maxWidth: 500 }}>
        <div className="profile-avatar-lg">{user.name[0]}</div>
        <h2 style={{ marginBottom: 20 }}>{user.name}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[['Volunteer ID', user.volunteerId], ['Role', user.role], ['Email', user.email || '—'], ['Phone', user.phone || '—'], ['Taluka', user.taluka], ['District', user.district]].map(([k, v]) => (
            <div key={k} className="profile-row">
              <span className="profile-key">{k}</span>
              <span className="profile-val">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function VolunteerDashboard() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="vol-dashboard">
      <aside className="vol-sidebar">
        <div className="sidebar-logo">
          <Link to="/" className="sidebar-brand"><span>🌿</span><span>SFD</span></Link>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className={`sidebar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
            <span>📊</span> Dashboard
          </Link>
          <Link to="/dashboard/profile" className={`sidebar-link ${location.pathname.includes('profile') ? 'active' : ''}`}>
            <span>👤</span> My Profile
          </Link>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user.name[0]}</div>
            <div>
              <p className="sidebar-user-name">{user.name}</p>
              <p className="sidebar-user-id">{user.volunteerId}</p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm sidebar-logout" onClick={() => { logout(); navigate('/login'); }}>🚪 Logout</button>
        </div>
      </aside>

      <main className="vol-main">
        <div className="vol-topbar">
          <h1 className="vol-topbar-title">Volunteer Dashboard</h1>
          <span className="badge badge-admin">Volunteer</span>
        </div>
        <div className="vol-content">
          <Routes>
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<VolProfile />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
