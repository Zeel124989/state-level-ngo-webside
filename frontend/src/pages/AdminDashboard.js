import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventAPI, userAPI, reportAPI } from '../utils/api';
import { format } from 'date-fns';
import { GUJARAT_DISTRICTS, STATUS_COLORS, MONTHS } from '../utils/constants';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './AdminDashboard.css';

/* ─── Sidebar ─── */
function AdminSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const links = [
    { to: '/admin', label: 'Overview', icon: '📊', exact: true },
    { to: '/admin/events', label: 'Events', icon: '📅' },
    { to: '/admin/volunteers', label: 'Volunteers', icon: '👥' },
    { to: '/admin/reports', label: 'Reports', icon: '📈' },
  ];
  return (
    <aside className="admin-sidebar">
      <div className="sidebar-logo">
        <Link to="/" className="sidebar-brand"><span>🌿</span><span>SFD</span></Link>
      </div>
      <nav className="sidebar-nav">
        {links.map(l => {
          const active = l.exact ? location.pathname === l.to : location.pathname.startsWith(l.to);
          return (
            <Link key={l.to} to={l.to} className={`sidebar-link ${active ? 'active' : ''}`}>
              <span>{l.icon}</span>{l.label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user.name[0]}</div>
          <div>
            <p className="sidebar-user-name">{user.name}</p>
            <p className="sidebar-user-id">Administrator</p>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm sidebar-logout" onClick={() => { logout(); navigate('/login'); }}>🚪 Logout</button>
      </div>
    </aside>
  );
}

/* ─── Overview ─── */
function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [recentEvents, setRecentEvents] = useState([]);

  useEffect(() => {
    Promise.all([
      eventAPI.getStats(),
      eventAPI.getAll({ limit: 5, status: 'pending' }),
    ]).then(([s, e]) => {
      setStats(s.data.data);
      setRecentEvents(e.data.data);
    }).catch(() => toast.error('Failed to load stats'));
  }, []);

  const COLORS = ['#001122', '#003366', '#D4A017', '#EF4444'];

  return (
    <div className="admin-overview">
      {stats && (
        <>
          <div className="admin-stat-cards grid-4">
            {[
              { label: 'Total Events', value: stats.total, icon: '📋', color: '#001122', sub: `${stats.thisMonth} this month` },
              { label: 'Pending Review', value: stats.pending, icon: '⏳', color: '#d97706', sub: 'Awaiting approval' },
              { label: 'Approved', value: stats.approved, icon: '✅', color: '#16a34a', sub: 'Published events' },
              { label: 'Rejected', value: stats.total - stats.approved - stats.pending, icon: '❌', color: '#dc2626', sub: 'Not approved' },
            ].map(s => (
              <div key={s.label} className="admin-stat-card card">
                <div className="admin-stat-top">
                  <div className="admin-stat-icon" style={{ background: s.color + '15', color: s.color }}>{s.icon}</div>
                  <span className="admin-stat-num" style={{ color: s.color }}>{s.value}</span>
                </div>
                <div className="admin-stat-label">{s.label}</div>
                <div className="admin-stat-sub">{s.sub}</div>
              </div>
            ))}
          </div>

          <div className="admin-charts">
            <div className="chart-card card">
              <h3 className="chart-title">Events by District</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.byDistrict.map(d => ({ name: d._id, count: d.count }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#003366" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card card">
              <h3 className="chart-title">Status Distribution</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={[
                    { name: 'Approved', value: stats.approved },
                    { name: 'Pending', value: stats.pending },
                    { name: 'Rejected', value: Math.max(0, stats.total - stats.approved - stats.pending) },
                  ]} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                    {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <div className="pending-section card">
        <div className="pending-header">
          <h3>Pending Approvals</h3>
          <Link to="/admin/events?status=pending" className="btn btn-ghost btn-sm">View All →</Link>
        </div>
        {recentEvents.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🎉</div><h3>All caught up!</h3><p>No events pending review.</p></div>
        ) : (
          <div className="pending-list">
            {recentEvents.map(event => (
              <PendingEventRow key={event._id} event={event} onRefresh={() => {
                eventAPI.getAll({ limit: 5, status: 'pending' }).then(e => setRecentEvents(e.data.data));
              }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PendingEventRow({ event, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState('');

  const handle = async (action, rejectionReason) => {
    setLoading(true);
    try {
      await eventAPI.review(event._id, { action, rejectionReason, isHighlighted: false });
      toast.success(`Event ${action === 'approve' ? 'approved' : 'rejected'}`);
      onRefresh();
    } catch { toast.error('Action failed'); }
    finally { setLoading(false); setShowReject(false); }
  };

  return (
    <div className="pending-row">
      <div className="pending-thumb">
        {event.media?.[0]?.url ? <img src={event.media[0].url} alt="" /> : <span>📅</span>}
      </div>
      <div className="pending-info">
        <h4>{event.title}</h4>
        <p className="pending-meta">
          📍 {event.location?.taluka}, {event.location?.district} &bull;
          👤 {event.postedBy?.name} ({event.postedBy?.volunteerId}) &bull;
          📅 {format(new Date(event.date), 'dd MMM yyyy')}
        </p>
        {showReject && (
          <div className="reject-input-wrap">
            <input className="form-input" placeholder="Reason for rejection (optional)" value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        )}
      </div>
      <div className="pending-actions">
        {!showReject ? (
          <>
            <button className="btn btn-accent btn-sm" onClick={() => handle('approve')} disabled={loading}>✓ Approve</button>
            <button className="btn btn-danger btn-sm" onClick={() => setShowReject(true)} disabled={loading}>✕ Reject</button>
          </>
        ) : (
          <>
            <button className="btn btn-danger btn-sm" onClick={() => handle('reject', reason)} disabled={loading}>Confirm Reject</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowReject(false)}>Cancel</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Events Management ─── */
function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', district: '', search: '', page: 1 });
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [reviewModal, setReviewModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [highlight, setHighlight] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await eventAPI.getAll({ ...filters, limit: 10 });
      setEvents(data.data);
      setPagination(data.pagination);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleReview = async (action) => {
    try {
      await eventAPI.review(reviewModal._id, { action, rejectionReason: rejectReason, isHighlighted: highlight });
      toast.success(`Event ${action === 'approve' ? 'approved' : 'rejected'}`);
      setReviewModal(null);
      setRejectReason('');
      setHighlight(false);
      fetchEvents();
    } catch { toast.error('Action failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await eventAPI.delete(id);
      toast.success('Event deleted');
      fetchEvents();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="admin-events">
      <div className="admin-section-header">
        <h2>Events Management</h2>
      </div>

      <div className="filters card">
        <input className="form-input" placeholder="🔍 Search events..." value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value, page: 1 })} style={{ maxWidth: 260 }} />
        <select className="form-select" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })} style={{ maxWidth: 160 }}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select className="form-select" value={filters.district} onChange={e => setFilters({ ...filters, district: e.target.value, page: 1 })} style={{ maxWidth: 180 }}>
          <option value="">All Districts</option>
          {GUJARAT_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ status: '', district: '', search: '', page: 1 })}>Clear</button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Event</th><th>Volunteer</th><th>Location</th><th>Date</th><th>Status</th><th>Media</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div></td></tr>
            ) : events.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state" style={{ padding: 40 }}><div className="empty-state-icon">📭</div><h3>No events found</h3></div></td></tr>
            ) : events.map(event => {
              const sc = STATUS_COLORS[event.status];
              return (
                <tr key={event._id}>
                  <td>
                    <div className="event-row-title">{event.title}</div>
                    {event.isHighlighted && <span style={{ fontSize: '0.7rem', color: '#B45309' }}>⭐ Featured</span>}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{event.postedBy?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{event.postedBy?.volunteerId}</div>
                  </td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{event.location?.taluka}, {event.location?.district}</td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{format(new Date(event.date), 'dd MMM yyyy')}</td>
                  <td><span className={`badge badge-${event.status}`}>{sc?.label}</span></td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{event.media?.length || 0} photos</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {event.status === 'pending' && (
                        <button className="btn btn-accent btn-sm" onClick={() => { setReviewModal(event); setHighlight(false); }}>Review</button>
                      )}
                      {event.status === 'approved' && (
                        <button className="btn btn-ghost btn-sm" onClick={async () => {
                          await eventAPI.toggleHighlight(event._id);
                          toast.success(event.isHighlighted ? 'Removed from featured' : 'Added to featured');
                          fetchEvents();
                        }}>{event.isHighlighted ? '★' : '☆'}</button>
                      )}
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(event._id)}>🗑</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${filters.page === p ? 'active' : ''}`} onClick={() => setFilters({ ...filters, page: p })}>{p}</button>
          ))}
        </div>
      )}

      {reviewModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setReviewModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Review Event</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setReviewModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="review-event-info">
                <h4>{reviewModal.title}</h4>
                <p style={{ color: 'var(--text-secondary)', margin: '8px 0' }}>{reviewModal.description}</p>
                <div style={{ display: 'flex', gap: 16, fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                  <span>📍 {reviewModal.location?.taluka}, {reviewModal.location?.district}</span>
                  <span>📅 {format(new Date(reviewModal.date), 'dd MMM yyyy')}</span>
                  <span>👤 {reviewModal.postedBy?.name}</span>
                </div>
                {reviewModal.media?.length > 0 && (
                  <div className="review-media">
                    {reviewModal.media.map((m, i) => (
                      <img key={i} src={m.url} alt="" className="review-thumb" />
                    ))}
                  </div>
                )}
              </div>
              <div className="divider" />
              <div className="form-group">
                <label className="form-label">Feature this event on homepage?</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={highlight} onChange={e => setHighlight(e.target.checked)} />
                  <span style={{ fontSize: '0.9rem' }}>Yes, mark as highlighted/featured</span>
                </label>
              </div>
              <div className="form-group" style={{ marginTop: 12 }}>
                <label className="form-label">Rejection Reason (if rejecting)</label>
                <textarea className="form-textarea" rows={2} placeholder="Optional: reason for rejection" value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => handleReview('reject')}>✕ Reject</button>
              <button className="btn btn-accent" onClick={() => handleReview('approve')}>✓ Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Volunteers Management ─── */
function AdminVolunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | volunteer object
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', taluka: '', district: '' });
  const [saving, setSaving] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await userAPI.getAll({ search, limit: 20 });
      setVolunteers(data.data);
    } catch { toast.error('Failed to load volunteers'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => {
    setForm({ name: '', email: '', phone: '', password: '', taluka: '', district: '' });
    setModal('create');
  };

  const openEdit = (v) => {
    setForm({ name: v.name, email: v.email || '', phone: v.phone || '', password: '', taluka: v.taluka, district: v.district });
    setModal(v);
  };

  const handleSave = async () => {
    if (!form.name || !form.district || !form.taluka) return toast.error('Fill required fields');
    setSaving(true);
    try {
      if (modal === 'create') {
        if (!form.password) return toast.error('Password required');
        await userAPI.create(form);
        toast.success('Volunteer created');
      } else {
        await userAPI.update(modal._id, form);
        toast.success('Volunteer updated');
      }
      setModal(null);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this volunteer?')) return;
    try {
      await userAPI.delete(id);
      toast.success('Volunteer deleted');
      fetch();
    } catch { toast.error('Delete failed'); }
  };

  const talukas = GUJARAT_DISTRICTS ? (require('../utils/constants').DISTRICT_TALUKAS[form.district] || []) : [];

  return (
    <div className="admin-volunteers">
      <div className="admin-section-header">
        <h2>Volunteers Management</h2>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Volunteer</button>
      </div>

      <div className="filters card">
        <input className="form-input" placeholder="🔍 Search by name, email, ID..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Volunteer</th><th>ID</th><th>Contact</th><th>Location</th><th>Joined</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Loading...</td></tr>
            ) : volunteers.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state" style={{ padding: 40 }}><div className="empty-state-icon">👥</div><h3>No volunteers found</h3></div></td></tr>
            ) : volunteers.map(v => (
              <tr key={v._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="vol-mini-avatar">{v.name[0]}</div>
                    <span style={{ fontWeight: 600 }}>{v.name}</span>
                  </div>
                </td>
                <td><span className="badge badge-admin">{v.volunteerId}</span></td>
                <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {v.email && <div>{v.email}</div>}
                  {v.phone && <div>{v.phone}</div>}
                </td>
                <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{v.taluka}, {v.district}</td>
                <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{format(new Date(v.createdAt), 'dd MMM yyyy')}</td>
                <td>
                  <span className={`badge ${v.isActive ? 'badge-approved' : 'badge-rejected'}`}>{v.isActive ? 'Active' : 'Inactive'}</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(v)}>✏️</button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(v._id)}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{modal === 'create' ? 'Add Volunteer' : 'Edit Volunteer'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                {modal === 'create' && (
                  <div className="form-group" style={{ gridColumn: '1/-1' }}>
                    <label className="form-label">Password *</label>
                    <input className="form-input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">District *</label>
                  <select className="form-select" value={form.district} onChange={e => setForm({ ...form, district: e.target.value, taluka: '' })}>
                    <option value="">Select District</option>
                    {GUJARAT_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Taluka *</label>
                  <select className="form-select" value={form.taluka} onChange={e => setForm({ ...form, taluka: e.target.value })} disabled={!form.district}>
                    <option value="">Select Taluka</option>
                    {talukas.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : modal === 'create' ? 'Create' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Reports ─── */
function AdminReports() {
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null);
  const [generating, setGenerating] = useState(false);
  const now = new Date();

  const fetch = async () => {
    try {
      const { data } = await reportAPI.getAll();
      setReports(data.data);
      if (data.data.length > 0) setSelected(data.data[0]);
    } catch { toast.error('Failed to load reports'); }
  };

  useEffect(() => { fetch(); }, []);

  const generate = async () => {
    setGenerating(true);
    try {
      const { data } = await reportAPI.generate({ month: now.getMonth() + 1, year: now.getFullYear() });
      toast.success('Report generated!');
      fetch();
      setSelected(data.data);
    } catch { toast.error('Generation failed'); }
    finally { setGenerating(false); }
  };

  return (
    <div className="admin-reports">
      <div className="admin-section-header">
        <h2>Monthly Reports</h2>
        <button className="btn btn-primary" onClick={generate} disabled={generating}>
          {generating ? '⏳ Generating...' : '⚡ Generate This Month'}
        </button>
      </div>

      <div className="reports-layout">
        <div className="reports-list card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Available Reports
          </div>
          {reports.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}>
              <div className="empty-state-icon">📊</div>
              <h3>No reports yet</h3>
              <p>Generate your first report above</p>
            </div>
          ) : reports.map(r => (
            <button key={r._id} className={`report-item ${selected?._id === r._id ? 'active' : ''}`} onClick={() => setSelected(r)}>
              <span className="report-month">{MONTHS[r.month - 1]} {r.year}</span>
              <span className="report-events">{r.totalEvents} events</span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="report-detail card">
            <div className="report-detail-header">
              <h3>{MONTHS[selected.month - 1]} {selected.year} Report</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Generated: {format(new Date(selected.generatedAt), 'dd MMM yyyy, HH:mm')}
              </span>
            </div>

            <div className="report-stats grid-4" style={{ margin: '20px 0' }}>
              {[
                { label: 'Total Events', value: selected.totalEvents, icon: '📋' },
                { label: 'Approved', value: selected.approvedEvents, icon: '✅' },
                { label: 'Volunteers', value: selected.totalVolunteers, icon: '👥' },
                { label: 'Districts', value: selected.districtBreakdown?.length || 0, icon: '🗺️' },
              ].map(s => (
                <div key={s.label} className="report-stat">
                  <span className="report-stat-icon">{s.icon}</span>
                  <span className="report-stat-num">{s.value}</span>
                  <span className="report-stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            {selected.topVolunteers?.length > 0 && (
              <div className="report-section">
                <h4>🏆 Top Volunteers</h4>
                {selected.topVolunteers.map((v, i) => (
                  <div key={i} className="top-vol-row">
                    <span className="top-vol-rank">#{i + 1}</span>
                    <span className="top-vol-name">{v.name}</span>
                    <span className="top-vol-count">{v.eventCount} events</span>
                    <span className="top-vol-dist">{v.districts?.join(', ')}</span>
                  </div>
                ))}
              </div>
            )}

            {selected.districtBreakdown?.length > 0 && (
              <div className="report-section">
                <h4>📍 District Breakdown</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={selected.districtBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="eventCount" fill="#001122" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {selected.highlightedEvents?.length > 0 && (
              <div className="report-section">
                <h4>⭐ Highlighted Events</h4>
                <div className="report-highlights">
                  {selected.highlightedEvents.map((e, i) => (
                    <div key={i} className="report-highlight-item">
                      {e.mediaUrl ? <img src={e.mediaUrl} alt={e.title} /> : <div className="report-highlight-placeholder">📅</div>}
                      <p>{e.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Admin Dashboard ─── */
export default function AdminDashboard() {
  const location = useLocation();
  const getTitle = () => {
    if (location.pathname.includes('events')) return 'Events Management';
    if (location.pathname.includes('volunteers')) return 'Volunteers';
    if (location.pathname.includes('reports')) return 'Reports';
    return 'Admin Overview';
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-topbar">
          <h1 className="admin-topbar-title">{getTitle()}</h1>
          <span className="badge badge-admin">Administrator</span>
        </div>
        <div className="admin-content">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="volunteers" element={<AdminVolunteers />} />
            <Route path="reports" element={<AdminReports />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
