import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  getProject, updateProject, getTasks, getLogs, getAttachments, getContacts,
  reorderTasks, reorderAttachments, generateProjectStatus
} from '../api';
import TaskModal from './TaskModal';
import LogModal from './LogModal';
import AttachmentModal from './AttachmentModal';
import ContactModal from './ContactModal';
import MarkdownRenderer from './MarkdownRenderer';
import MarkdownEditor from './MarkdownEditor';
import './ProjectView.css';

function ProjectView({ userId }) {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [taskFilter, setTaskFilter] = useState('all'); // all, open, completed
  const [editingStatus, setEditingStatus] = useState(false);
  const [statusContent, setStatusContent] = useState('');
  const [generatingStatus, setGeneratingStatus] = useState(false);
  
  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const loadProjectData = () => {
    getProject(projectId)
      .then(data => {
        setProject(data);
        setStatusContent(data.current_status || '');
        setTasks(data.tasks || []);
        setLogs(data.logs || []);
        setAttachments(data.attachments || []);
        setContacts(data.contacts || []);
      })
      .catch(err => console.error('Error loading project:', err));
  };

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const handleSaveStatus = () => {
    updateProject(projectId, { current_status: statusContent })
      .then(() => {
        setEditingStatus(false);
        loadProjectData();
      })
      .catch(err => console.error('Error updating status:', err));
  };

  const handleGenerateStatus = () => {
    setGeneratingStatus(true);
    generateProjectStatus(projectId)
      .then(data => {
        setStatusContent(data.status);
        setEditingStatus(true);
        setGeneratingStatus(false);
      })
      .catch(err => {
        console.error('Error generating status:', err);
        setGeneratingStatus(false);
      });
  };

  const handleTaskDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order_index for all items
    const updates = items.map((item, index) => ({
      id: item.id,
      order_index: index
    }));

    setTasks(items);
    reorderTasks(updates).catch(err => console.error('Error reordering tasks:', err));
  };

  const handleAttachmentDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(attachments);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updates = items.map((item, index) => ({
      id: item.id,
      order_index: index
    }));

    setAttachments(items);
    reorderAttachments(updates).catch(err => console.error('Error reordering attachments:', err));
  };

  const filteredTasks = tasks.filter(task => {
    if (taskFilter === 'open') return task.status !== 'completed';
    if (taskFilter === 'completed') return task.status === 'completed';
    return true;
  });

  const getPriorityLabel = (priority) => {
    const labels = { 1: 'HIGH', 2: 'MEDIUM', 3: 'LOW' };
    return labels[priority] || 'UNKNOWN';
  };

  const getPriorityClass = (priority) => {
    const classes = { 1: 'priority-high', 2: 'priority-medium', 3: 'priority-low' };
    return classes[priority] || '';
  };

  if (!project) {
    return <div>Loading...</div>;
  }

  return (
    <div className="project-view">
      <div className="project-header">
        <h1>{project.name}</h1>
        <span className={`priority-badge ${getPriorityClass(project.priority)}`}>
          {getPriorityLabel(project.priority)}
        </span>
      </div>

      {project.description && (
        <div className="project-description">
          <MarkdownRenderer content={project.description} />
        </div>
      )}

      <div className="project-status">
        <div className="section-header">
          <h2>Current Status</h2>
          <div className="header-actions">
            <button 
              className="btn-success btn-sm" 
              onClick={handleGenerateStatus}
              disabled={generatingStatus}
            >
              {generatingStatus ? 'Generating...' : '🤖 AI Generate'}
            </button>
            {!editingStatus && (
              <button className="btn-secondary btn-sm" onClick={() => setEditingStatus(true)}>
                Edit
              </button>
            )}
          </div>
        </div>
        {editingStatus ? (
          <div>
            <MarkdownEditor
              value={statusContent}
              onChange={setStatusContent}
            />
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleSaveStatus}>Save</button>
              <button className="btn-secondary" onClick={() => setEditingStatus(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="status-content">
            {statusContent ? (
              <MarkdownRenderer content={statusContent} />
            ) : (
              <p className="empty-message">No status set yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Tasks Section */}
      <div className="project-section">
        <div className="section-header">
          <h2>Tasks</h2>
          <div className="header-actions">
            <select value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)}>
              <option value="all">All Tasks</option>
              <option value="open">Open Only</option>
              <option value="completed">Completed Only</option>
            </select>
            <button className="btn-primary btn-sm" onClick={() => { setEditingItem(null); setShowTaskModal(true); }}>
              + Add Task
            </button>
          </div>
        </div>
        
        <DragDropContext onDragEnd={handleTaskDragEnd}>
          <Droppable droppableId="tasks">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="items-list">
                {filteredTasks.length === 0 ? (
                  <p className="empty-message">No tasks found.</p>
                ) : (
                  filteredTasks.map((task, index) => (
                    <Draggable key={task.id} draggableId={`task-${task.id}`} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`item ${task.status === 'completed' ? 'completed' : ''}`}
                        >
                          <div className="item-header">
                            <span className="drag-handle">⋮⋮</span>
                            <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                              {getPriorityLabel(task.priority)}
                            </span>
                            <span className="item-title">{task.title}</span>
                            {task.due_date && (
                              <span className="task-due">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                            )}
                          </div>
                          {task.description && (
                            <div className="item-content">
                              <MarkdownRenderer content={task.description} />
                            </div>
                          )}
                          <div className="item-actions">
                            <button className="btn-secondary btn-sm" onClick={() => { setEditingItem(task); setShowTaskModal(true); }}>
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Logs Section */}
      <div className="project-section">
        <div className="section-header">
          <h2>Activity Logs</h2>
          <button className="btn-primary btn-sm" onClick={() => { setEditingItem(null); setShowLogModal(true); }}>
            + Add Log
          </button>
        </div>
        <div className="items-list">
          {logs.length === 0 ? (
            <p className="empty-message">No logs yet.</p>
          ) : (
            logs.map(log => (
              <div key={log.id} className="item">
                <div className="item-header">
                  <span className="log-date">
                    {new Date(log.log_date).toLocaleDateString()} {new Date(log.log_date).toLocaleTimeString()}
                  </span>
                  {log.title && <span className="item-title">{log.title}</span>}
                </div>
                <div className="item-content">
                  <MarkdownRenderer content={log.content} />
                </div>
                <div className="item-actions">
                  <button className="btn-secondary btn-sm" onClick={() => { setEditingItem(log); setShowLogModal(true); }}>
                    Edit
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Attachments Section */}
      <div className="project-section">
        <div className="section-header">
          <h2>Attachments</h2>
          <button className="btn-primary btn-sm" onClick={() => { setEditingItem(null); setShowAttachmentModal(true); }}>
            + Add Attachment
          </button>
        </div>
        
        <DragDropContext onDragEnd={handleAttachmentDragEnd}>
          <Droppable droppableId="attachments">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="items-list">
                {attachments.length === 0 ? (
                  <p className="empty-message">No attachments yet.</p>
                ) : (
                  attachments.map((attachment, index) => (
                    <Draggable key={attachment.id} draggableId={`attachment-${attachment.id}`} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="item"
                        >
                          <div className="item-header">
                            <span className="drag-handle">⋮⋮</span>
                            <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="item-title">
                              📎 {attachment.name}
                            </a>
                          </div>
                          {attachment.description && (
                            <div className="item-content">{attachment.description}</div>
                          )}
                          <div className="item-actions">
                            <button className="btn-secondary btn-sm" onClick={() => { setEditingItem(attachment); setShowAttachmentModal(true); }}>
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Contacts Section */}
      <div className="project-section">
        <div className="section-header">
          <h2>Contacts</h2>
          <button className="btn-primary btn-sm" onClick={() => { setEditingItem(null); setShowContactModal(true); }}>
            + Add Contact
          </button>
        </div>
        <div className="contacts-grid">
          {contacts.length === 0 ? (
            <p className="empty-message">No contacts yet.</p>
          ) : (
            contacts.map(contact => (
              <div key={contact.id} className="contact-card">
                <h4>{contact.name}</h4>
                {contact.role && <p className="contact-role">{contact.role}</p>}
                {contact.email && <p className="contact-info">📧 {contact.email}</p>}
                {contact.phone && <p className="contact-info">📞 {contact.phone}</p>}
                {contact.notes && <p className="contact-notes">{contact.notes}</p>}
                <button className="btn-secondary btn-sm" onClick={() => { setEditingItem(contact); setShowContactModal(true); }}>
                  Edit
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modals */}
      {showTaskModal && (
        <TaskModal
          projectId={projectId}
          task={editingItem}
          onClose={() => { setShowTaskModal(false); setEditingItem(null); loadProjectData(); }}
        />
      )}
      {showLogModal && (
        <LogModal
          projects={[project]}
          initialProjectId={projectId}
          log={editingItem}
          onClose={() => { setShowLogModal(false); setEditingItem(null); loadProjectData(); }}
        />
      )}
      {showAttachmentModal && (
        <AttachmentModal
          projectId={projectId}
          attachment={editingItem}
          onClose={() => { setShowAttachmentModal(false); setEditingItem(null); loadProjectData(); }}
        />
      )}
      {showContactModal && (
        <ContactModal
          projectId={projectId}
          contact={editingItem}
          onClose={() => { setShowContactModal(false); setEditingItem(null); loadProjectData(); }}
        />
      )}
    </div>
  );
}

export default ProjectView;
