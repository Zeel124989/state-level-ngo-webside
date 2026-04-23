import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { eventAPI } from '../utils/api';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import './HomePage.css';

export default function HomePage() {
  const [data, setData] = useState({ highlighted: [], upcoming: [], gallery: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventAPI.getPublic().then(r => {
      setData(r.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-grid" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge">🌿 SFD - Students for Development</div>
          <h1 className="hero-title">
            Empowering Students,<br />
            <span className="hero-title-accent">Building Nation</span>
          </h1>
          <p className="hero-subtitle">
            Students for Development (SFD), known as Vikasarth Vidyarthi in Hindi, is a nationwide initiative launched in 1990 by the Akhil Bharatiya Vidyarthi Parishad (ABVP). Its primary mission is to promote a holistic and indigenous perspective on sustainable development among the student community.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-accent btn-lg">Join as Volunteer →</Link>
            <a href="#events" className="btn btn-outline btn-lg hero-outline-btn">View Events</a>
          </div>
          <div className="hero-stats">
            {[['250+', 'Active Volunteers'], ['33', 'Districts'], ['500+', 'Events Done'], ['10K+', 'Lives Impacted']].map(([num, label]) => (
              <div key={label} className="hero-stat">
                <span className="hero-stat-num">{num}</span>
                <span className="hero-stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-scroll-hint">
          <span>Scroll to explore</span>
          <div className="scroll-arrow" />
        </div>
      </section>

      {/* About */}
      <section id="about" className="about-section">
        <div className="container">
          <div className="about-grid">
            <div className="about-content">
              <div className="section-tag">About Us</div>
              <h2 className="section-title">Who We Are</h2>
              <p className="about-text">
                Students for Development (SFD), known as Vikasarth Vidyarthi in Hindi, is a nationwide initiative launched in 1990 by the Akhil Bharatiya Vidyarthi Parishad (ABVP). Its primary mission is to promote a holistic and indigenous perspective on sustainable development among the student community.
              </p>
              <p className="about-text">
                The organization operates on the principle that "Development" should not just be about economic growth, but should encompass environmental protection, cultural preservation, and social welfare.
              </p>
              <div className="about-values">
                {[['🤝', 'Seva', 'Selfless service is our foundation'],
                  ['🌱', 'Sustainability', 'Long-term impact over quick fixes'],
                  ['📊', 'Transparency', 'Open reporting and accountability']].map(([icon, title, desc]) => (
                  <div key={title} className="value-card">
                    <span className="value-icon">{icon}</span>
                    <div><strong>{title}</strong><p>{desc}</p></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="about-visual">
              <div className="about-img-grid">
                <div className="about-img about-img-1">🌳</div>
                <div className="about-img about-img-2">🏥</div>
                <div className="about-img about-img-3">📚</div>
                <div className="about-img about-img-4">🤲</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlighted Events */}
      {data.highlighted.length > 0 && (
        <section className="highlighted-section">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Featured</div>
              <h2 className="section-title">Highlighted Events</h2>
              <p className="section-subtitle">Our most impactful events, curated from monthly reports</p>
            </div>
            <div className="highlighted-grid">
              {data.highlighted.map((event, i) => (
                <div key={event._id} className={`highlighted-card ${i === 0 ? 'highlighted-card--large' : ''}`}>
                  <div className="highlighted-img">
                    {event.media?.[0]?.url ? (
                      <img src={event.media[0].url} alt={event.title} loading="lazy" />
                    ) : (
                      <div className="highlighted-placeholder">📅</div>
                    )}
                    <div className="highlighted-overlay">
                      <div className="highlighted-info">
                        <span className="highlighted-date">
                          {format(new Date(event.date), 'dd MMM yyyy')}
                        </span>
                        <h3 className="highlighted-title">{event.title}</h3>
                        <p className="highlighted-loc">📍 {event.location?.taluka}, {event.location?.district}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section id="events" className="upcoming-section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">What's Next</div>
            <h2 className="section-title">Upcoming Events</h2>
            <p className="section-subtitle">Events happening soon across Gujarat — join and make a difference</p>
          </div>

          {loading ? (
            <div className="events-loading">
              {[1, 2, 3].map(i => <div key={i} className="event-skeleton" />)}
            </div>
          ) : data.upcoming.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3>No upcoming events</h3>
              <p>Check back soon for new events!</p>
            </div>
          ) : (
            <div className="upcoming-list">
              {data.upcoming.map((event) => (
                <div key={event._id} className="upcoming-item card card-hover">
                  <div className="upcoming-date-box">
                    <span className="upcoming-day">{format(new Date(event.date), 'dd')}</span>
                    <span className="upcoming-month">{format(new Date(event.date), 'MMM')}</span>
                    <span className="upcoming-year">{format(new Date(event.date), 'yyyy')}</span>
                  </div>
                  <div className="upcoming-info">
                    <h3 className="upcoming-title">{event.title}</h3>
                    <p className="upcoming-desc">{event.description}</p>
                    <div className="upcoming-meta">
                      <span>📍 {event.location?.taluka}, {event.location?.district}</span>
                      {event.postedBy?.name && <span>👤 {event.postedBy.name}</span>}
                    </div>
                  </div>
                  {event.media?.[0]?.url && (
                    <div className="upcoming-thumb">
                      <img src={event.media[0].url} alt={event.title} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="gallery-section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Gallery</div>
            <h2 className="section-title">Moments of Impact</h2>
            <p className="section-subtitle">A glimpse into the work we do across Gujarat</p>
          </div>
          <div className="gallery-grid">
            {[
              '/gallery/event1.jpg',
              '/gallery/event2.jpg',
              '/gallery/event3.jpg',
              '/gallery/event4.jpg',
              '/gallery/event5.jpg',
              '/gallery/event6.jpg',
              '/gallery/event7.jpg',
              '/gallery/event8.jpg'
            ].map((src, i) => (
              <div key={i} className={`gallery-item ${i === 0 || i === 5 ? 'gallery-item--wide' : ''}`}>
                <img src={src} alt="Event" loading="lazy" onError={(e) => e.target.style.display = 'none'} />
                <div className="gallery-item-overlay" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Ready to Make a Difference?</h2>
              <p>Join hundreds of volunteers across Gujarat in creating lasting community impact.</p>
              <Link to="/login" className="btn btn-accent btn-lg">Get Started Today →</Link>
            </div>
            <div className="cta-decoration">
              <span>🌿</span><span>🤝</span><span>🌱</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
