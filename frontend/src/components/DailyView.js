import React, { useState, useEffect } from 'react';
import { getTasks, getLogs, createLog, getProjects, generateDailyPlan } from '../api';
import LogModal from './LogModal';
import MarkdownRenderer from './MarkdownRenderer';
import './DailyView.css';

function DailyView({ userId }) {
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [aiPlan, setAiPlan] = useState('');
  const [loadingPlan, setLoadingPlan] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const loadData = () => {
    // Load open tasks
    getTasks({ status: 'open,in_progress' })
      .then(data => {
        // Filter and sort tasks
        const openTasks = data.filter(t => t.status !== 'completed');
        setTasks(openTasks);
      })
      .catch(err => console.error('Error loading tasks:', err));

    // Load today's logs
    getLogs({ date: today })
      .then(data => setLogs(data))
      .catch(err => console.error('Error loading logs:', err));

    // Load projects for the log modal
    getProjects(userId)
      .then(data => setProjects(data))
      .catch(err => console.error('Error loading projects:', err));
  };

  useEffect(() => {
    loadData();
  }, [userId, today]);

  const handleCreateLog = (projectId) => {
    setSelectedProjectId(projectId);
    setSelectedLog(null);
    setShowLogModal(true);
  };

  const handleEditLog = (log) => {
    setSelectedLog(log);
    setSelectedProjectId(null);
    setShowLogModal(true);
  };

  const handleModalClose = () => {
    setShowLogModal(false);
    setSelectedProjectId(null);
    setSelectedLog(null);
    loadData();
  };

  const handleGeneratePlan = () => {
    setLoadingPlan(true);
    generateDailyPlan(userId)
      .then(data => {
        setAiPlan(data.plan);
        setLoadingPlan(false);
      })
      .catch(err => {
        console.error('Error generating plan:', err);
        setLoadingPlan(false);
      });
  };

  const getPriorityLabel = (priority) => {
    const labels = { 1: 'HIGH', 2: 'MEDIUM', 3: 'LOW' };
    return labels[priority] || 'UNKNOWN';
  };

  const getPriorityClass = (priority) => {
    const classes = { 1: 'priority-high', 2: 'priority-medium', 3: 'priority-low' };
    return classes[priority] || '';
  };

  // Group tasks by project
  const tasksByProject = tasks.reduce((acc, task) => {
    const projectName = task.project_name || 'Unknown Project';
    if (!acc[projectName]) {
      acc[projectName] = [];
    }
    acc[projectName].push(task);
    return acc;
  }, {});

  return (
    <div className="daily-view">
      <div className="daily-header">
        <h1>Daily View - {new Date().toLocaleDateString()}</h1>
        <button className="btn-success" onClick={handleGeneratePlan} disabled={loadingPlan}>
          {loadingPlan ? 'Generating...' : '🤖 Generate Daily Plan'}
        </button>
      </div>

      {aiPlan && (
        <div className="ai-plan-section">
          <h2>AI-Generated Daily Plan</h2>
          <MarkdownRenderer content={aiPlan} />
        </div>
      )}

      <div className="daily-content">
        <div className="tasks-section">
          <h2>Open Tasks</h2>
          {Object.keys(tasksByProject).length === 0 ? (
            <p className="empty-message">No open tasks for today!</p>
          ) : (
            Object.entries(tasksByProject).map(([projectName, projectTasks]) => (
              <div key={projectName} className="project-tasks-group">
                <h3>{projectName}</h3>
                <div className="tasks-list">
                  {projectTasks
                    .sort((a, b) => a.priority - b.priority)
                    .map(task => (
                      <div key={task.id} className="task-item">
                        <div className="task-header">
                          <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                            {getPriorityLabel(task.priority)}
                          </span>
                          <span className="task-title">{task.title}</span>
                          {task.due_date && (
                            <span className="task-due">
                              Due: {new Date(task.due_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {task.description && (
                          <div className="task-description">
                            <MarkdownRenderer content={task.description} />
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="logs-section">
          <div className="logs-header">
            <h2>Today's Activity Log</h2>
            <button className="btn-primary" onClick={() => handleCreateLog(null)}>
              + Add Log
            </button>
          </div>
          
          <div className="logs-list">
            {logs.length === 0 ? (
              <p className="empty-message">No logs for today yet.</p>
            ) : (
              logs.map(log => (
                <div key={log.id} className="log-item">
                  <div className="log-header">
                    <span className="log-project">{log.project_name}</span>
                    <span className="log-time">
                      {new Date(log.log_date).toLocaleTimeString()}
                    </span>
                    <button 
                      className="btn-edit-icon" 
                      onClick={() => handleEditLog(log)}
                      title="Edit log"
                    >
                      ✏️
                    </button>
                  </div>
                  {log.title && <h4 className="log-title">{log.title}</h4>}
                  <div className="log-content">
                    <MarkdownRenderer content={log.content} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showLogModal && (
        <LogModal
          projects={projects}
          initialProjectId={selectedProjectId}
          log={selectedLog}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default DailyView;
