import { useEffect, useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import Spinner from './ui/Spinner.jsx';

export default function ProjectsPage() {
  const { token } = useAuthContext();
  const api = useApi(token);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    loadProjects();
  }, [token]);

  const loadProjects = async () => {
    if (!token) return;
    try {
      const projectsRes = await api.get('/projects');
      setProjects(projectsRes);
    } catch (ex) {
      console.error(ex);
    } finally {
      setLoading(false);
    }
  };

  const uploadFiles = async (files, projectId) => {
    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('files', file));

    try {
      await api.post(`/projects/${projectId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      loadProjects();
    } catch (ex) {
      alert('Upload failed: ' + ex.message);
    }
  };

  const downloadFile = (projectId, fileId, fileName) => {
    window.open(`/api/projects/${projectId}/download/${fileId}`, '_blank');
  };

  if (loading) return <div className="centered"><Spinner size={28} /></div>;

  return (
    <div className="page">
      <div className="header">
        <h1 className="h1">Projects</h1>
        <p className="subtitle">{projects.length} projects</p>
      </div>

      <div className="projects-grid">
        {projects.map(project => (
          <div key={project.id} className="project-card">
            <div className="project-header">
              <h3 className="project-title">{project.name}</h3>
              <span className="project-status">{project.status}</span>
            </div>
            <p className="project-deadline">Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}</p>
            <div className="project-languages">
              {project.languages.map(lang => (
                <span key={lang} className="lang-tag">{lang}</span>
              ))}
            </div>
            <div className="project-files">
              <h4>Files ({project.files.length})</h4>
              <div className="files-list">
                {project.files.map(file => (
                  <div key={file._id} className="file-item">
                    <span>{file.name} ({(file.size / 1024).toFixed(1)}KB)</span>
                    <button onClick={() => downloadFile(project.id, file._id, file.name)} className="download-btn">
                      Download
                    </button>
                  </div>
                ))}
              </div>
              <input
                key={fileInputKey}
                type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx,.zip"
                onChange={e => uploadFiles(e.target.files, project.id)}
                className="file-input"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
