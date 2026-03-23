const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const { headers: extraHeaders, ...rest } = options;
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    ...rest,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Request failed');
  return json;
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

export function registerUser(name, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginUser(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getUsers(token) {
  return request('/api/users', { headers: authHeaders(token) });
}

export function getProjects(token) {
  return request('/api/projects', { headers: authHeaders(token) });
}

export function createProject(data, token) {
  return request('/api/projects', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export function getProject(id, token) {
  return request(`/api/projects/${id}`, { headers: authHeaders(token) });
}

export function updateProject(id, data, token) {
  return request(`/api/projects/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export function deleteProject(id, token) {
  return request(`/api/projects/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export function addProjectMember(id, email, token) {
  return request(`/api/projects/${id}/members`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ email }),
  });
}

export function removeProjectMember(id, userId, token) {
  return request(`/api/projects/${id}/members/${userId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export function getIssues(projectId, token) {
  return request(`/api/projects/${projectId}/issues`, { headers: authHeaders(token) });
}

export function createIssue(projectId, data, token) {
  return request(`/api/projects/${projectId}/issues`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export function getIssue(id, token) {
  return request(`/api/issues/${id}`, { headers: authHeaders(token) });
}

export function updateIssue(id, data, token) {
  return request(`/api/issues/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

export function deleteIssue(id, token) {
  return request(`/api/issues/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export function addComment(id, text, token) {
  return request(`/api/issues/${id}/comments`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ text }),
  });
}
