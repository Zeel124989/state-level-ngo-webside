import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { eventAPI } from '../../utils/api';
import { GUJARAT_DISTRICTS, DISTRICT_TALUKAS, PLATFORMS } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import './EventForm.css';

export default function EventForm({ onSuccess, onCancel }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    district: user?.district || '',
    taluka: user?.taluka || '',
    date: '',
    platforms: [],
    isUpcoming: false,
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const talukas = DISTRICT_TALUKAS[form.district] || [];

  const onDrop = useCallback((accepted) => {
    const newFiles = accepted.slice(0, 5 - files.length);
    setFiles((prev) => [...prev, ...newFiles.map((f) => Object.assign(f, { preview: URL.createObjectURL(f) }))]);
  }, [files.length]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 5, disabled: files.length >= 5,
  });

  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const togglePlatform = (p) => {
    setForm((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(p) ? prev.platforms.filter((x) => x !== p) : [...prev.platforms, p],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.date || !form.district || !form.taluka) {
      return toast.error('Please fill all required fields');
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'platforms') fd.append(k, JSON.stringify(v));
        else fd.append(k, v);
      });
      files.forEach((f) => fd.append('media', f));
      await eventAPI.create(fd);
      toast.success('Event submitted for admin approval!');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="event-form">
      <div className="event-form-grid">
        {/* Title */}
        <div className="form-group event-form-full">
          <label className="form-label">Event Title *</label>
          <input className="form-input" placeholder="e.g., Tree Plantation Drive" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>

        {/* Description */}
        <div className="form-group event-form-full">
          <label className="form-label">Description *</label>
          <textarea className="form-textarea" placeholder="Describe the event, its goals, and impact..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
        </div>

        {/* District */}
        <div className="form-group">
          <label className="form-label">District *</label>
          <select className="form-select" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, taluka: '' })}>
            <option value="">Select District</option>
            {GUJARAT_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Taluka */}
        <div className="form-group">
          <label className="form-label">Taluka *</label>
          <select className="form-select" value={form.taluka} onChange={(e) => setForm({ ...form, taluka: e.target.value })} disabled={!form.district}>
            <option value="">Select Taluka</option>
            {talukas.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Date */}
        <div className="form-group">
          <label className="form-label">Event Date *</label>
          <input type="date" className="form-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>

        {/* Upcoming toggle */}
        <div className="form-group">
          <label className="form-label">Event Status</label>
          <div className="toggle-wrap">
            <label className="toggle-label">
              <input type="checkbox" checked={form.isUpcoming} onChange={(e) => setForm({ ...form, isUpcoming: e.target.checked })} className="toggle-input" />
              <span className="toggle-switch" />
              <span className="toggle-text">{form.isUpcoming ? '🔔 Upcoming Event' : '✅ Past Event'}</span>
            </label>
          </div>
        </div>

        {/* Platforms */}
        <div className="form-group event-form-full">
          <label className="form-label">Share On Platforms</label>
          <div className="platform-picker">
            {PLATFORMS.map((p) => (
              <button key={p.value} type="button" className={`platform-btn ${form.platforms.includes(p.value) ? 'platform-btn--active' : ''}`}
                style={{ '--platform-color': p.color }} onClick={() => togglePlatform(p.value)}>
                <span>{p.icon}</span>
                <span>{p.label}</span>
                {form.platforms.includes(p.value) && <span className="platform-check">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Media upload */}
        <div className="form-group event-form-full">
          <label className="form-label">Photos / Posters (up to 5)</label>
          <div {...getRootProps()} className={`dropzone ${isDragActive ? 'dropzone--active' : ''} ${files.length >= 5 ? 'dropzone--disabled' : ''}`}>
            <input {...getInputProps()} />
            <div className="dropzone-content">
              <span className="dropzone-icon">🖼️</span>
              <p className="dropzone-text">
                {isDragActive ? 'Drop files here...' : 'Drag & drop images, or click to browse'}
              </p>
              <p className="dropzone-hint">{files.length}/5 files • JPG, PNG, GIF • Max 10MB each</p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="file-previews">
              {files.map((f, i) => (
                <div key={i} className="file-preview">
                  <img src={f.preview} alt={f.name} />
                  <button type="button" className="file-remove" onClick={() => removeFile(i)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="event-form-actions">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting...</> : '📤 Submit for Approval'}
        </button>
      </div>
    </form>
  );
}
