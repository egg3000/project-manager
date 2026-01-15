import React, { useState } from 'react';
import { createProject, updateProject } from '../api';
import MarkdownEditor from './MarkdownEditor';

function ProjectModal({ userId, project, onClose }) {
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    current_status: project?.current_status || '',
    priority: project?.priority || 3
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = { ...formData, user_id: userId };
    
    const promise = project
      ? updateProject(project.id, formData)
      : createProject(data);
    
    promise
      .then(() => onClose())
      .catch(err => console.error('Error saving project:', err));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{project ? 'Edit Project' : 'New Project'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
            >
              <option value={1}>High</option>
              <option value={2}>Medium</option>
              <option value={3}>Low</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <MarkdownEditor
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
            />
          </div>

          <div className="form-group">
            <label>Current Status</label>
            <MarkdownEditor
              value={formData.current_status}
              onChange={(value) => setFormData({ ...formData, current_status: value })}
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProjectModal;
