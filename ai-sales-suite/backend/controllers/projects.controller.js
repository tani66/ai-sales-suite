const { Project } = require('../models');

function cryptoId(prefix = 'id') {
  return `${prefix}_` + Math.random().toString(36).slice(2, 10);
}

function recomputeProgress(project) {
  const tasks = project.tasks || [];
  if (!tasks.length) { project.progress = 0; return; }
  const done = tasks.filter(t => t.done).length;
  project.progress = Math.round((done / tasks.length) * 100);
  if (project.progress === 100) project.status = 'COMPLETED';
  else if (project.progress > 0 && project.status === 'PLANNING') project.status = 'IN_PROGRESS';
}

exports.list = async (req, res) => {
  const projects = await Project.findAll({
    where: { owner_id: req.user.id },
    order: [['created_at', 'DESC']]
  });
  res.json(projects);
};

exports.getOne = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  res.json(p);
};

exports.create = async (req, res) => {
  const data = req.body || {};
  const project = await Project.create({
    ...data,
    tasks: data.tasks || [],
    meetings: data.meetings || [],
    owner_id: req.user.id
  });
  res.status(201).json(project);
};

exports.update = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  Object.assign(p, req.body || {});
  recomputeProgress(p);
  await p.save();
  res.json(p);
};

exports.remove = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  await p.destroy();
  res.json({ ok: true });
};

// Tasks
exports.addTask = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  const { title } = req.body || {};
  if (!title) return res.status(400).json({ message: 'title required' });
  const tasks = [...(p.tasks || []), { id: cryptoId('task'), title, done: false, created_at: new Date().toISOString() }];
  p.tasks = tasks;
  recomputeProgress(p);
  await p.save();
  res.json(p);
};

exports.toggleTask = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  const taskId = req.params.taskId;
  const tasks = (p.tasks || []).map(t => t.id === taskId ? { ...t, done: !t.done } : t);
  p.tasks = tasks;
  recomputeProgress(p);
  await p.save();
  res.json(p);
};

exports.deleteTask = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  p.tasks = (p.tasks || []).filter(t => t.id !== req.params.taskId);
  recomputeProgress(p);
  await p.save();
  res.json(p);
};

// Meetings
exports.addMeeting = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  const { title, date, time, attendees = [] } = req.body || {};
  if (!title || !date) return res.status(400).json({ message: 'title and date required' });
  p.meetings = [...(p.meetings || []), { id: cryptoId('mtg'), title, date, time: time || '10:00', attendees }];
  await p.save();
  res.json(p);
};

exports.deleteMeeting = async (req, res) => {
  const p = await Project.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!p) return res.status(404).json({ message: 'Project not found' });
  p.meetings = (p.meetings || []).filter(m => m.id !== req.params.meetingId);
  await p.save();
  res.json(p);
};
