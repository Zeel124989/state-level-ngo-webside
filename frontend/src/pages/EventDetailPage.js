import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { eventAPI } from '../utils/api';
import { STATUS_COLORS, PLATFORMS } from '../utils/constants';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import './EventDetailPage.css';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    eventAPI.getOne(id)
      .then(r => setEvent(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="loading-screen"><div className="spinner" /></div>
  );

  if (!event) return (
    <div style={{ textAlign: 'center', padding: '120px 24px' }}>
      <h2>Event not found</h2>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>← Back to Home</Link>
    </div>
  );

  const sc = STATUS_COLORS[event.status];

  return (
    <div className="event-detail-page">
      <Navbar />
      <div className="container" style={{ paddingTop: 100, paddingBottom: 60 }}>
        <Link to="/" className="btn btn-ghost btn-sm back-btn">← Back</Link>

        <div className="event-detail-grid">
          {/* Media */}
          <div className="event-detail-media">
            {event.media?.length > 0 ? (
              <>
                <div className="event-main-img">
                  <img src={event.media[activeImg]?.url} alt={event.title} />
                </div>
                {event.media.length > 1 && (
                  <div className="event-thumbnails">
                    {event.media.map((m, i) => (
                      <button key={i} className={`event-thumb ${i === activeImg ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                        <img src={m.url} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="event-no-media">📅</div>
            )}
          </div>

          {/* Info */}
          <div className="event-detail-info">
            <div className="event-detail-badges">
              <span className={`badge badge-${event.status}`}>{sc?.label}</span>
              {event.isHighlighted && <span className="badge" style={{ background: '#FFF8E1', color: '#B45309' }}>⭐ Featured</span>}
              {event.isUpcoming && <span className="badge" style={{ background: '#EDE9FE', color: '#5B21B6' }}>🔔 Upcoming</span>}
            </div>

            <h1 className="event-detail-title">{event.title}</h1>

            <div className="event-detail-meta-grid">
              <div className="event-meta-item"><span>📅</span><div><strong>Date</strong><p>{format(new Date(event.date), 'EEEE, dd MMMM yyyy')}</p></div></div>
              <div className="event-meta-item"><span>📍</span><div><strong>Location</strong><p>{event.location?.taluka}, {event.location?.district}, Gujarat</p></div></div>
              {event.postedBy && (
                <div className="event-meta-item"><span>👤</span><div><strong>Organized by</strong><p>{event.postedBy.name} ({event.postedBy.volunteerId})</p></div></div>
              )}
              {event.approvedAt && (
                <div className="event-meta-item"><span>✅</span><div><strong>Approved on</strong><p>{format(new Date(event.approvedAt), 'dd MMM yyyy')}</p></div></div>
              )}
            </div>

            <div className="divider" />

            <div className="event-detail-desc">
              <h3>About this Event</h3>
              <p>{event.description}</p>
            </div>

            {event.platforms?.length > 0 && (
              <>
                <div className="divider" />
                <div className="event-detail-platforms">
                  <h3>Shared On</h3>
                  <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                    {event.platforms.map(p => {
                      const pl = PLATFORMS.find(x => x.value === p);
                      return pl ? (
                        <span key={p} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 'var(--radius-md)', background: pl.color + '15', color: pl.color, fontWeight: 600, fontSize: '0.875rem' }}>
                          {pl.icon} {pl.label}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
