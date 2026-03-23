const store = require('../store/inMemoryStore');

function getProjects(req, res) {
  const projects = store.getProjectsByUserId(req.user.id);
  res.json({ success: true, data: projects });
}

function createProject(req, res) {
  const { name, key, description } = req.body;
  if (!name || !key) return res.status(400).json({ success: false, message: 'Name and key required.' });
  const project = store.createProject({ name, key, description, ownerId: req.user.id });
  res.status(201).json({ success: true, data: project });
}

function getProject(req, res) {
  const project = store.findProjectById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (!project.memberIds.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden.' });
  res.json({ success: true, data: project });
}

function updateProject(req, res) {
  const project = store.findProjectById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ success: false, message: 'Only owner can update.' });
  const updated = store.updateProject(req.params.id, req.body);
  res.json({ success: true, data: updated });
}

function deleteProject(req, res) {
  const project = store.findProjectById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ success: false, message: 'Only owner can delete.' });
  store.deleteProject(req.params.id);
  res.json({ success: true, message: 'Project deleted.' });
}

function addMember(req, res) {
  const { email } = req.body;
  const project = store.findProjectById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ success: false, message: 'Only owner can manage members.' });
  const user = store.findUserByEmail(email);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  const updated = store.addProjectMember(req.params.id, user.id);
  res.json({ success: true, data: updated });
}

function removeMember(req, res) {
  const project = store.findProjectById(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ success: false, message: 'Only owner can manage members.' });
  const updated = store.removeProjectMember(req.params.id, req.params.userId);
  res.json({ success: true, data: updated });
}

module.exports = { getProjects, createProject, getProject, updateProject, deleteProject, addMember, removeMember };
