import { useState, useEffect, useRef } from 'react';
import { getIssue, updateIssue, deleteIssue, addComment, getUsers } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const STATUSES = ['todo', 'in-progress', 'in-review', 'done'];
const TYPES = ['task', 'bug', 'story', 'epic'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function IssueModal({ issueId, onClose, onUpdated, onDeleted }) {
  const { token, user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [titleVal, setTitleVal] = useState('');
  const [descVal, setDescVal] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const titleRef = useRef(null);
  const descRef = useRef(null);

  useEffect(() => {
    Promise.all([getIssue(issueId, token), getUsers(token)])
      .then(([issueRes, usersRes]) => {
        setIssue(issueRes.data);
        setTitleVal(issueRes.data.title || '');
        setDescVal(issueRes.data.description || '');
        setUsers(usersRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [issueId, token]);

  async function save(field, value) {
    try {
      const res = await updateIssue(issueId, { [field]: value }, token);
      setIssue(res.data);
      if (onUpdated) onUpdated(res.data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTitleBlur() {
    setEditingTitle(false);
    if (titleVal !== issue.title) await save('title', titleVal);
  }

  async function handleDescBlur() {
    setEditingDesc(false);
    if (descVal !== issue.description) await save('description', descVal);
  }

  async function handleFieldChange(field, value) {
    setIssue((i) => ({ ...i, [field]: value }));
    await save(field, value);
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const res = await addComment(issueId, commentText, token);
      setIssue(res.data);
      setCommentText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCommentLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this issue?')) return;
    try {
      await deleteIssue(issueId, token);
      if (onDeleted) onDeleted(issueId);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return (
    <div className="modal-overlay">
      <div className="modal modal-lg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
        <div className="spinner" />
      </div>
    </div>
  );

  if (!issue) return null;

  const assignee = users.find((u) => u.id === issue.assigneeId);
  const reporter = users.find((u) => u.id === issue.reporterId) || issue.reporter;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-2">
            <span className={`badge badge-type-${issue.type}`}>{issue.type}</span>
            <span className="text-sm text-secondary">{issue.key || `#${issue.id}`}</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
        </div>

        {error && <div className="alert alert-error" style={{ margin: '0 24px' }}>{error}</div>}

        <div className="modal-body issue-modal-layout">
          <div className="issue-modal-main">
            {editingTitle ? (
              <input
                ref={titleRef}
                className="form-control issue-modal-title"
                value={titleVal}
                onChange={(e) => setTitleVal(e.target.value)}
                onBlur={handleTitleBlur}
                autoFocus
              />
            ) : (
              <h2
                className="issue-modal-title"
                onClick={() => setEditingTitle(true)}
                title="Click to edit"
              >
                {issue.title}
              </h2>
            )}

            <div className="issue-modal-section-label">Description</div>
            {editingDesc ? (
              <textarea
                ref={descRef}
                className="form-control"
                value={descVal}
                onChange={(e) => setDescVal(e.target.value)}
                onBlur={handleDescBlur}
                rows={5}
                autoFocus
              />
            ) : (
              <div
                className="issue-modal-description"
                onClick={() => setEditingDesc(true)}
                title="Click to edit"
              >
                {issue.description || <span className="text-secondary">Add a description...</span>}
              </div>
            )}

            <div className="issue-modal-section-label" style={{ marginTop: 24 }}>Comments</div>
            <div className="comment-list">
              {(issue.comments || []).map((c) => (
                <div key={c.id} className="comment-item">
                  <Avatar name={c.author?.name || c.authorName || 'U'} size="sm" />
                  <div className="comment-body">
                    <div className="flex items-center gap-2">
                      <span className="comment-author">{c.author?.name || c.authorName || 'Unknown'}</span>
                      <span className="comment-date">{formatDate(c.createdAt)}</span>
                    </div>
                    <div className="comment-text">{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <form className="comment-add" onSubmit={handleAddComment}>
              <Avatar name={user?.name || ''} size="sm" />
              <div style={{ flex: 1 }}>
                <textarea
                  className="form-control"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={2}
                />
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="btn btn-primary btn-sm" disabled={commentLoading}>
                    {commentLoading ? 'Saving...' : 'Save'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCommentText('')}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="issue-modal-sidebar">
            <div className="sidebar-field">
              <div className="sidebar-field-label">Status</div>
              <select
                className="form-control"
                value={issue.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="sidebar-field">
              <div className="sidebar-field-label">Priority</div>
              <select
                className="form-control"
                value={issue.priority}
                onChange={(e) => handleFieldChange('priority', e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>

            <div className="sidebar-field">
              <div className="sidebar-field-label">Assignee</div>
              <select
                className="form-control"
                value={issue.assigneeId || ''}
                onChange={(e) => handleFieldChange('assigneeId', e.target.value || null)}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
              {assignee && (
                <div className="flex items-center gap-2 mt-2">
                  <Avatar name={assignee.name} size="sm" />
                  <span className="text-sm">{assignee.name}</span>
                </div>
              )}
            </div>

            <div className="sidebar-field">
              <div className="sidebar-field-label">Reporter</div>
              <div className="flex items-center gap-2">
                <Avatar name={reporter?.name || 'Unknown'} size="sm" />
                <span className="text-sm">{reporter?.name || 'Unknown'}</span>
              </div>
            </div>

            <div className="sidebar-field">
              <div className="sidebar-field-label">Created</div>
              <div className="text-sm text-secondary">{formatDate(issue.createdAt)}</div>
            </div>

            <div className="sidebar-field">
              <div className="sidebar-field-label">Updated</div>
              <div className="text-sm text-secondary">{formatDate(issue.updatedAt)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
