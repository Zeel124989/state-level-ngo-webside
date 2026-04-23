import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { STATUS_COLORS, PLATFORMS } from '../../utils/constants';
import './EventCard.css';

export default function EventCard({ event, showStatus = false, showActions = false, onApprove, onReject, onHighlight, onDelete }) {
  const statusColor = STATUS_COLORS[event.status];
  const thumbnail = event.media?.[0]?.url;
  const platforms = event.platforms || [];

  return (
    <div className={`event-card card card-hover ${event.isHighlighted ? 'event-card--highlighted' : ''}`}>
      <div className="event-card-image">
        {thumbnail ? (
          <img src={thumbnail} alt={event.title} loading="lazy" />
        ) : (
          <div className="event-card-placeholder">
            <span>📅</span>
          </div>
        )}
        {event.isHighlighted && <div className="highlight-badge">⭐ Featured</div>}
        {event.isUpcoming && <div className="upcoming-badge">🔔 Upcoming</div>}
      </div>

      <div className="event-card-body">
        <div className="event-card-meta">
          <span className="event-date">
            📅 {format(new Date(event.date), 'dd MMM yyyy')}
          </span>
          <span className="event-location">
            📍 {event.location?.taluka}, {event.location?.district}
          </span>
        </div>

        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-desc">{event.description}</p>

        <div className="event-card-footer">
          {showStatus && (
            <span className={`badge badge-${event.status}`} style={{ background: statusColor?.bg, color: statusColor?.text }}>
              {statusColor?.label}
            </span>
          )}

          {platforms.length > 0 && (
            <div className="platform-icons">
              {platforms.map((p) => {
                const platform = PLATFORMS.find((pl) => pl.value === p);
                return platform ? (
                  <span key={p} className="platform-icon" title={platform.label} style={{ background: platform.color + '20', color: platform.color }}>
                    {platform.icon}
                  </span>
                ) : null;
              })}
            </div>
          )}

          {event.postedBy?.name && (
            <span className="event-author">👤 {event.postedBy.name}</span>
          )}
        </div>

        {showActions && (
          <div className="event-card-actions">
            {event.status === 'pending' && onApprove && (
              <button className="btn btn-accent btn-sm" onClick={() => onApprove(event)}>✓ Approve</button>
            )}
            {event.status === 'pending' && onReject && (
              <button className="btn btn-danger btn-sm" onClick={() => onReject(event)}>✕ Reject</button>
            )}
            {event.status === 'approved' && onHighlight && (
              <button className="btn btn-ghost btn-sm" onClick={() => onHighlight(event._id)}>
                {event.isHighlighted ? '★ Unfeature' : '☆ Feature'}
              </button>
            )}
            {onDelete && (
              <button className="btn btn-danger btn-sm" onClick={() => onDelete(event._id)}>🗑</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
