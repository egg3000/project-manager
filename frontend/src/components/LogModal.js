import React, { useState } from 'react';
import { createLog, updateLog, deleteLog } from '../api';
import MarkdownEditor from './MarkdownEditor';

function LogModal({ projects, initialProjectId, log, onClose }) {
  const [formData, setFormData] = useState({
    project_id: log?.project_id || initialProjectId || (projects.length > 0 ? projects[0].id : ''),
    title: log?.title || '',
    content: log?.content || '',
    log_date: log?.log_date ? new Date(log.log_date).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16)
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const promise = log
      ? updateLog(log.id, formData)
      : createLog(formData);
    
    promise
      .then(() => onClose())
      .catch(err => console.error('Error saving log:', err));
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this log?')) {
      deleteLog(log.id)
        .then(() => onClose())
        .catch(err => console.error('Error deleting log:', err));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{log ? 'Edit Log' : 'New Log'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project *</label>
            <select
              value={formData.project_id}
              onChange={(e) => setFormData({ ...formData, project_id: parseInt(e.target.value) })}
              required
            >
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Date/Time</label>
            <input
              type="datetime-local"
              value={formData.log_date}
              onChange={(e) => setFormData({ ...formData, log_date: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Title (optional)</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Content *</label>
            <MarkdownEditor
              value={formData.content}
              onChange={(value) => setFormData({ ...formData, content: value })}
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            {log && (
              <button type="button" className="btn-danger" onClick={handleDelete}>Delete</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default LogModal;
