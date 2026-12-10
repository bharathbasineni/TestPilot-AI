import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error, fallback = 'Request failed. Please try again.') {
  const data = error?.response?.data;
  if (data?.details && Array.isArray(data.details) && data.details.length > 0) {
    return data.details.map((d) => d.message).join(' ');
  }
  if (data?.error) {
    return data.error;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while contacting the backend server.';
  }
  if (error?.message === 'Network Error') {
    return 'Cannot reach the backend API server on port 5000.';
  }
  return error?.message || fallback;
}

export async function checkApiHealth() {
  try {
    const response = await api.get('/health');
    return {
      ok: true,
      database: response.data?.database || 'disconnected',
      data: response.data,
    };
  } catch {
    return { ok: false, database: 'unknown', data: null };
  }
}

// Projects
export async function fetchProjects() {
  const res = await api.get('/projects');
  return res.data.data || [];
}

export async function createProjectApi(payload) {
  const res = await api.post('/projects', payload);
  return res.data.data;
}

export async function updateProjectApi(id, payload) {
  const res = await api.put(`/projects/${id}`, payload);
  return res.data.data;
}

export async function deleteProjectApi(id) {
  const res = await api.delete(`/projects/${id}`);
  return res.data.data;
}

// Test Cases
export async function fetchTestCases() {
  const res = await api.get('/test-cases');
  return res.data.data || [];
}

export async function createTestCaseApi(payload) {
  const res = await api.post('/test-cases', payload);
  return res.data.data;
}

export async function updateTestCaseApi(id, payload) {
  const res = await api.put(`/test-cases/${id}`, payload);
  return res.data.data;
}

export async function deleteTestCaseApi(id) {
  const res = await api.delete(`/test-cases/${id}`);
  return res.data.data;
}

// Bug Reports
export async function fetchBugs() {
  const res = await api.get('/bugs');
  return res.data.data || [];
}

export async function createBugApi(payload) {
  const res = await api.post('/bugs', payload);
  return res.data.data;
}

export async function updateBugApi(id, payload) {
  const res = await api.put(`/bugs/${id}`, payload);
  return res.data.data;
}

export async function deleteBugApi(id) {
  const res = await api.delete(`/bugs/${id}`);
  return res.data.data;
}

// Test Executions
export async function fetchExecutions() {
  const res = await api.get('/executions');
  return res.data.data || [];
}

export async function createExecutionApi(payload) {
  const res = await api.post('/executions', payload);
  return res.data.data;
}

export default api;
