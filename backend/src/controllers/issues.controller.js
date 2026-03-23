const store = require('../store/inMemoryStore');

function getIssues(req, res) {
  const project = store.findProjectById(req.params.projectId);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (!project.memberIds.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden.' });
  const issues = store.getIssuesByProject(req.params.projectId);
  res.json({ success: true, data: issues });
}

function createIssue(req, res) {
  const project = store.findProjectById(req.params.projectId);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  if (!project.memberIds.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden.' });
  const { title, description, status, type, priority, assigneeId } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Title required.' });
  const issue = store.createIssue({ projectId: req.params.projectId, title, description, status, type, priority, assigneeId, reporterId: req.user.id });
  res.status(201).json({ success: true, data: issue });
}

function getIssue(req, res) {
  const issue = store.findIssueById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });
  const project = store.findProjectById(issue.projectId);
  if (!project.memberIds.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden.' });
  const issueComments = store.getCommentsByIssue(issue.id);
  res.json({ success: true, data: { ...issue, comments: issueComments } });
}

function updateIssue(req, res) {
  const issue = store.findIssueById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });
  const project = store.findProjectById(issue.projectId);
  if (!project.memberIds.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden.' });
  const updated = store.updateIssue(req.params.id, req.body);
  res.json({ success: true, data: updated });
}

function deleteIssue(req, res) {
  const issue = store.findIssueById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });
  const project = store.findProjectById(issue.projectId);
  if (project.ownerId !== req.user.id) return res.status(403).json({ success: false, message: 'Only owner can delete issues.' });
  store.deleteIssue(req.params.id);
  res.json({ success: true, message: 'Issue deleted.' });
}

function addComment(req, res) {
  const issue = store.findIssueById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });
  const { text } = req.body;
  if (!text) return res.status(400).json({ success: false, message: 'Comment text required.' });
  const comment = store.addComment({ issueId: req.params.id, text, authorId: req.user.id });
  res.status(201).json({ success: true, data: comment });
}

module.exports = { getIssues, createIssue, getIssue, updateIssue, deleteIssue, addComment };
