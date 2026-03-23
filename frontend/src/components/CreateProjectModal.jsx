import { useState } from 'react';
import { createProject } from '../api/api';
import { useAuth } from '../context/AuthContext';

function generateKey(name) {
  return name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export default function CreateProjectModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [form, setForm] = useState({ name: '', key: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleNameChange(e) {
    const name = e.target.value;
    setForm((f) => ({ ...f, name, key: generateKey(name) }));
  }

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'key') {
      setForm((f) => ({ ...f, key: value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name is required');
    if (!form.key.trim()) return setError('Key is required');
    setError('');
    setLoading(true);
    try {
      const res = await createProject(form, token);
      onCreated(res.data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create Project</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label className="form-label">Project Name *</label>
              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleNameChange}
                placeholder="My awesome project"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Project Key *</label>
              <input
                className="form-control"
                name="key"
                value={form.key}
                onChange={handleChange}
                placeholder="MYPROJ"
                maxLength={6}
              />
              <div className="form-hint">Max 6 characters, uppercase letters and numbers</div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder="What is this project about?"
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
