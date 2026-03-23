import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Avatar from '../components/Avatar';
import CreateProjectModal from '../components/CreateProjectModal';

export default function DashboardPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    getProjects(token)
      .then((res) => setProjects(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  function handleProjectCreated(project) {
    setProjects((p) => [...p, project]);
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <header className="header">
          <div className="header-left">
            <h1 className="dashboard-title">Projects</h1>
          </div>
          <div className="header-right">
            {user && <Avatar name={user.name} size="md" />}
          </div>
        </header>

        <div className="page-content">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="flex justify-between items-center mb-4">
            <span className="text-secondary text-sm">{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + Create Project
            </button>
          </div>

          {loading ? (
            <div className="loading-page"><div className="spinner" /></div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-title">No projects yet</div>
              <div className="empty-state-text">Create your first project to get started.</div>
              <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                + Create Project
              </button>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="project-card"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="project-card-header">
                    <span className="project-key-badge">{project.key}</span>
                  </div>
                  <div className="project-card-name">{project.name}</div>
                  <div className="project-card-description">
                    {project.description || 'No description provided.'}
                  </div>
                  <div className="project-card-footer">
                    <div className="project-card-members">
                      {(project.members || []).slice(0, 4).map((m) => (
                        <Avatar key={m.id || m} name={m.name || m} size="sm" />
                      ))}
                    </div>
                    <div className="project-card-meta">
                      <span className="text-sm text-secondary">
                        {(project.members || []).length} member{(project.members || []).length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={handleProjectCreated}
        />
      )}
    </div>
  );
}
