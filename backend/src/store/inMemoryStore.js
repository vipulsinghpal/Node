const { v4: uuidv4 } = require('uuid');

const users = new Map();
const projects = new Map();
const issues = new Map();
const comments = new Map();

// ---------- Users ----------
function createUser({ name, email, passwordHash }) {
  const id = uuidv4();
  const user = { id, name, email, passwordHash, createdAt: new Date().toISOString() };
  users.set(id, user);
  return sanitizeUser(user);
}
function findUserByEmail(email) {
  for (const u of users.values())
    if (u.email.toLowerCase() === email.toLowerCase()) return u;
  return null;
}
function findUserById(id) {
  const u = users.get(id);
  return u ? sanitizeUser(u) : null;
}
function getAllUsers() {
  return [...users.values()].map(sanitizeUser);
}
function sanitizeUser(u) {
  const { passwordHash, ...safe } = u;
  return safe;
}

// ---------- Projects ----------
function createProject({ name, key, description = '', ownerId }) {
  const id = uuidv4();
  const project = { id, name, key: key.toUpperCase(), description, ownerId, memberIds: [ownerId], createdAt: new Date().toISOString() };
  projects.set(id, project);
  return project;
}
function getAllProjects() { return [...projects.values()]; }
function getProjectsByUserId(userId) {
  return [...projects.values()].filter(p => p.memberIds.includes(userId));
}
function findProjectById(id) { return projects.get(id) || null; }
function updateProject(id, updates) {
  const p = projects.get(id);
  if (!p) return null;
  const updated = { ...p, ...updates, id, ownerId: p.ownerId, memberIds: p.memberIds, createdAt: p.createdAt };
  projects.set(id, updated);
  return updated;
}
function deleteProject(id) {
  // delete associated issues and comments
  for (const [iid, issue] of issues.entries()) {
    if (issue.projectId === id) {
      for (const [cid, c] of comments.entries()) if (c.issueId === iid) comments.delete(cid);
      issues.delete(iid);
    }
  }
  return projects.delete(id);
}
function addProjectMember(projectId, userId) {
  const p = projects.get(projectId);
  if (!p) return null;
  if (!p.memberIds.includes(userId)) p.memberIds.push(userId);
  projects.set(projectId, p);
  return p;
}
function removeProjectMember(projectId, userId) {
  const p = projects.get(projectId);
  if (!p) return null;
  p.memberIds = p.memberIds.filter(id => id !== userId);
  projects.set(projectId, p);
  return p;
}

// ---------- Issues ----------
function createIssue({ projectId, title, description = '', status = 'todo', type = 'task', priority = 'medium', assigneeId = null, reporterId }) {
  const id = uuidv4();
  const existingInStatus = [...issues.values()].filter(i => i.projectId === projectId && i.status === status);
  const issue = { id, projectId, title, description, status, type, priority, assigneeId, reporterId, order: existingInStatus.length, comments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  issues.set(id, issue);
  return issue;
}
function getIssuesByProject(projectId) {
  return [...issues.values()].filter(i => i.projectId === projectId).sort((a, b) => a.order - b.order);
}
function findIssueById(id) { return issues.get(id) || null; }
function updateIssue(id, updates) {
  const issue = issues.get(id);
  if (!issue) return null;
  const allowed = ['title', 'description', 'status', 'type', 'priority', 'assigneeId', 'order'];
  const updated = { ...issue, updatedAt: new Date().toISOString() };
  for (const f of allowed) if (updates[f] !== undefined) updated[f] = updates[f];
  issues.set(id, updated);
  return updated;
}
function deleteIssue(id) {
  for (const [cid, c] of comments.entries()) if (c.issueId === id) comments.delete(cid);
  return issues.delete(id);
}

// ---------- Comments ----------
function addComment({ issueId, text, authorId }) {
  const id = uuidv4();
  const comment = { id, issueId, text, authorId, createdAt: new Date().toISOString() };
  comments.set(id, comment);
  return comment;
}
function getCommentsByIssue(issueId) {
  return [...comments.values()].filter(c => c.issueId === issueId);
}

// ---------- Reset (for tests) ----------
function resetStore() {
  users.clear(); projects.clear(); issues.clear(); comments.clear();
}

module.exports = {
  createUser, findUserByEmail, findUserById, getAllUsers,
  createProject, getAllProjects, getProjectsByUserId, findProjectById, updateProject, deleteProject, addProjectMember, removeProjectMember,
  createIssue, getIssuesByProject, findIssueById, updateIssue, deleteIssue,
  addComment, getCommentsByIssue,
  resetStore,
};
