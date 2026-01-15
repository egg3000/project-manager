const API_BASE_URL = 'http://localhost:5001/api';

// Generic fetch wrapper
async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Projects
export const getProjects = (userId) => apiFetch(`/projects?user_id=${userId}`);
export const getProject = (projectId) => apiFetch(`/projects/${projectId}`);
export const createProject = (data) => apiFetch('/projects', { method: 'POST', body: JSON.stringify(data) });
export const updateProject = (projectId, data) => apiFetch(`/projects/${projectId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteProject = (projectId) => apiFetch(`/projects/${projectId}`, { method: 'DELETE' });

// Tasks
export const getTasks = (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiFetch(`/tasks${queryString ? '?' + queryString : ''}`);
};
export const getTask = (taskId) => apiFetch(`/tasks/${taskId}`);
export const createTask = (data) => apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) });
export const updateTask = (taskId, data) => apiFetch(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTask = (taskId) => apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
export const reorderTasks = (data) => apiFetch('/tasks/reorder', { method: 'POST', body: JSON.stringify(data) });

// Logs
export const getLogs = (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiFetch(`/logs${queryString ? '?' + queryString : ''}`);
};
export const getLog = (logId) => apiFetch(`/logs/${logId}`);
export const createLog = (data) => apiFetch('/logs', { method: 'POST', body: JSON.stringify(data) });
export const updateLog = (logId, data) => apiFetch(`/logs/${logId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteLog = (logId) => apiFetch(`/logs/${logId}`, { method: 'DELETE' });

// Attachments
export const getAttachments = (projectId) => apiFetch(`/attachments?project_id=${projectId}`);
export const getAttachment = (attachmentId) => apiFetch(`/attachments/${attachmentId}`);
export const createAttachment = (data) => apiFetch('/attachments', { method: 'POST', body: JSON.stringify(data) });
export const updateAttachment = (attachmentId, data) => apiFetch(`/attachments/${attachmentId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteAttachment = (attachmentId) => apiFetch(`/attachments/${attachmentId}`, { method: 'DELETE' });
export const reorderAttachments = (data) => apiFetch('/attachments/reorder', { method: 'POST', body: JSON.stringify(data) });

// Contacts
export const getContacts = (projectId) => apiFetch(`/contacts?project_id=${projectId}`);
export const getContact = (contactId) => apiFetch(`/contacts/${contactId}`);
export const createContact = (data) => apiFetch('/contacts', { method: 'POST', body: JSON.stringify(data) });
export const updateContact = (contactId, data) => apiFetch(`/contacts/${contactId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteContact = (contactId) => apiFetch(`/contacts/${contactId}`, { method: 'DELETE' });

// AI/LLM
export const generateDailyPlan = (userId) => apiFetch('/ai/daily-plan', { method: 'POST', body: JSON.stringify({ user_id: userId }) });
export const generateProjectStatus = (projectId) => apiFetch(`/ai/generate-status/${projectId}`, { method: 'POST' });
