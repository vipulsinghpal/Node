import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProject, getIssues } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Avatar from '../components/Avatar';
import CreateIssueModal from '../components/CreateIssueModal';
import IssueModal from '../components/IssueModal';

const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'in-review', label: 'In Review' },
  { id: 'done', label: 'Done' },
];

export default function ProjectBoardPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedIssueId, setSelectedIssueId] = useState(null);

  useEffect(() => {
    Promise.all([getProject(id, token), getIssues(id, token)])
      .then(([projRes, issuesRes]) => {
        setProject(projRes.data);
        setIssues(issuesRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, token]);

  function handleIssueCreated(issue) {
    setIssues((prev) => [...prev, issue]);
  }

  function handleIssueUpdated(updated) {
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }

  function handleIssueDeleted(issueId) {
    setIssues((prev) => prev.filter((i) => i.id !== issueId));
  }

  function getIssuesByStatus(status) {
    return issues.filter((i) => i.status === status);
  }

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="app-layout">
      <Sidebar project={project} />
      <div className="main-content">
        <header className="header">
          <div className="header-left">
            <nav className="header-breadcrumb">
              <span
                className="btn-link"
                onClick={() => navigate('/dashboard')}
                style={{ cursor: 'pointer' }}
              >
                Projects
              </span>
              <span className="header-breadcrumb-sep">/</span>
              <span className="header-breadcrumb-current">{project?.name}</span>
            </nav>
          </div>
          <div className="header-right" />
        </header>

        <div className="page-content">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="board-page-header">
            <div className="flex items-center gap-3">
              <h1 className="board-page-title">{project?.name}</h1>
              {project?.key && <span className="project-key-badge">{project.key}</span>}
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + Create Issue
            </button>
          </div>

          <div className="board-container">
            {COLUMNS.map((col) => {
              const colIssues = getIssuesByStatus(col.id);
              return (
                <div key={col.id} className="board-column">
                  <div className="board-column-header">
                    <span className="board-column-title">{col.label}</span>
                    <span className="board-column-count">{colIssues.length}</span>
                  </div>
                  <div className="board-column-body">
                    {colIssues.map((issue) => (
                      <IssueCard
                        key={issue.id}
                        issue={issue}
                        onClick={() => setSelectedIssueId(issue.id)}
                      />
                    ))}
                    {colIssues.length === 0 && (
                      <div className="text-sm text-secondary" style={{ padding: '12px', textAlign: 'center' }}>
                        No issues
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateIssueModal
          projectId={id}
          onClose={() => setShowCreate(false)}
          onCreated={handleIssueCreated}
        />
      )}

      {selectedIssueId && (
        <IssueModal
          issueId={selectedIssueId}
          onClose={() => setSelectedIssueId(null)}
          onUpdated={handleIssueUpdated}
          onDeleted={handleIssueDeleted}
        />
      )}
    </div>
  );
}

function IssueCard({ issue, onClick }) {
  return (
    <div className={`issue-card issue-card-type-${issue.type}`} onClick={onClick}>
      <div className="issue-card-title">{issue.title}</div>
      <div className="issue-card-footer">
        <div className="issue-card-icons">
          <span className={`badge badge-type-${issue.type}`}>{issue.type}</span>
          <span className={`badge badge-priority-${issue.priority}`}>{issue.priority}</span>
        </div>
        {issue.assignee && <Avatar name={issue.assignee.name || issue.assignee} size="sm" />}
      </div>
    </div>
  );
}
