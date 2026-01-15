import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, deleteProject } from '../api';
import ProjectModal from './ProjectModal';
import './ProjectList.css';

function ProjectList({ userId }) {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const loadProjects = () => {
    getProjects(userId)
      .then(data => setProjects(data))
      .catch(err => console.error('Error loading projects:', err));
  };

  useEffect(() => {
    loadProjects();
  }, [userId]);

  const handleDelete = (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      deleteProject(projectId)
        .then(() => loadProjects())
        .catch(err => console.error('Error deleting project:', err));
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingProject(null);
    loadProjects();
  };

  const getPriorityLabel = (priority) => {
    const labels = { 1: 'HIGH', 2: 'MEDIUM', 3: 'LOW' };
    return labels[priority] || 'UNKNOWN';
  };

  const getPriorityClass = (priority) => {
    const classes = { 1: 'priority-high', 2: 'priority-medium', 3: 'priority-low' };
    return classes[priority] || '';
  };

  return (
    <div className="project-list">
      <div className="header">
        <h1>My Projects</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Project
        </button>
      </div>

      <div className="projects-grid">
        {projects.map(project => (
          <div key={project.id} className="project-card">
            <div className="project-card-header">
              <Link to={`/project/${project.id}`}>
                <h3>{project.name}</h3>
              </Link>
              <span className={`priority-badge ${getPriorityClass(project.priority)}`}>
                {getPriorityLabel(project.priority)}
              </span>
            </div>
            
            {project.description && (
              <p className="project-description">{project.description}</p>
            )}
            
            <div className="project-card-actions">
              <Link to={`/project/${project.id}`} className="btn-primary btn-sm">
                View
              </Link>
              <button className="btn-secondary btn-sm" onClick={() => handleEdit(project)}>
                Edit
              </button>
              <button className="btn-danger btn-sm" onClick={() => handleDelete(project.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <ProjectModal
          userId={userId}
          project={editingProject}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default ProjectList;
