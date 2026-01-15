import React, { useState } from 'react';
import { createAttachment, updateAttachment, deleteAttachment } from '../api';

function AttachmentModal({ projectId, attachment, onClose }) {
  const [formData, setFormData] = useState({
    name: attachment?.name || '',
    url: attachment?.url || '',
    description: attachment?.description || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = { ...formData, project_id: projectId };
    
    const promise = attachment
      ? updateAttachment(attachment.id, formData)
      : createAttachment(data);
    
    promise
      .then(() => onClose())
      .catch(err => console.error('Error saving attachment:', err));
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this attachment?')) {
      deleteAttachment(attachment.id)
        .then(() => onClose())
        .catch(err => console.error('Error deleting attachment:', err));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{attachment ? 'Edit Attachment' : 'New Attachment'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Project Summary Deck"
              required
            />
          </div>

          <div className="form-group">
            <label>URL/Link *</label>
            <input
              type="text"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://... or file://... or \\\\server\\path"
              required
            />
            <small>File path, network path, or web URL</small>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            {attachment && (
              <button type="button" className="btn-danger" onClick={handleDelete}>Delete</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default AttachmentModal;
