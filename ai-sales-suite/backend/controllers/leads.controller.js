const { Lead, Project } = require('../models');
const { searchCompanies } = require('../utils/companyData');

// === Match Score & Category logic (per spec) ===
// Score factors: budget weight, employee size weight, requirement match with user expertise.
function calculateMatchScore(lead, user) {
  let score = 0;

  // Budget: up to 40 pts
  const budget = Number(lead.estimated_budget) || 0;
  if (budget >= 100000) score += 40;
  else if (budget >= 50000) score += 30;
  else if (budget >= 20000) score += 20;
  else if (budget > 0) score += 10;

  // Employees: up to 20 pts (mid-size ideal)
  const emp = Number(lead.employees) || 0;
  if (emp >= 100 && emp <= 1000) score += 20;
  else if (emp > 1000) score += 15;
  else if (emp >= 25) score += 10;

  // Requirement vs expertise overlap: up to 40 pts
  const reqs = (lead.requirements || []).map(r => r.toLowerCase());
  const exp = ((user && user.expertise) || []).map(e => e.toLowerCase());
  if (reqs.length && exp.length) {
    const hits = reqs.filter(r => exp.some(e => r.includes(e) || e.includes(r))).length;
    score += Math.round((hits / reqs.length) * 40);
  } else if (reqs.length) {
    score += Math.min(25, reqs.length * 5);
  }

  return Math.max(0, Math.min(100, score));
}

function categoryFromScore(score) {
  if (score > 80) return 'HOT';
  if (score >= 50) return 'WARM';
  return 'COLD';
}

// === API ===

// POST /api/leads/discover  { niche, location }
exports.discover = async (req, res) => {
  const { niche = '', location = '' } = req.body || {};
  const results = searchCompanies({ niche, location });
  // attach a preview score for the UI
  const enriched = results.map(c => {
    const tmp = { estimated_budget: c.estimated_budget, employees: c.employees, requirements: c.requirements };
    const score = calculateMatchScore(tmp, req.user);
    return { ...c, score, category: categoryFromScore(score) };
  });
  res.json({ count: enriched.length, results: enriched });
};

// POST /api/leads  -> add to pipeline
exports.create = async (req, res) => {
  const data = req.body || {};
  const score = calculateMatchScore(data, req.user);
  const category = categoryFromScore(score);
  const lead = await Lead.create({
    ...data,
    score,
    category,
    stage: data.stage || 'NEW',
    owner_id: req.user.id
  });
  res.status(201).json(lead);
};

// GET /api/leads  (optionally ?stage=NEW)
exports.list = async (req, res) => {
  const where = { owner_id: req.user.id };
  if (req.query.stage) where.stage = req.query.stage;
  const leads = await Lead.findAll({ where, order: [['updated_at', 'DESC']] });
  res.json(leads);
};

// GET /api/leads/:id
exports.getOne = async (req, res) => {
  const lead = await Lead.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!lead) return res.status(404).json({ message: 'Lead not found' });
  res.json(lead);
};

// PATCH /api/leads/:id
exports.update = async (req, res) => {
  const lead = await Lead.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!lead) return res.status(404).json({ message: 'Lead not found' });

  const updates = req.body || {};
  Object.assign(lead, updates);

  // Re-compute score if relevant fields changed
  if ('estimated_budget' in updates || 'employees' in updates || 'requirements' in updates) {
    lead.score = calculateMatchScore(lead, req.user);
    lead.category = categoryFromScore(lead.score);
  }

  // === Move to Won -> auto-create Project ===
  let createdProject = null;
  if (updates.stage === 'WON') {
    const exists = await Project.findOne({ where: { lead_id: lead.id } });
    if (!exists) {
      const start = new Date();
      const deadline = new Date();
      deadline.setDate(start.getDate() + 60);
      createdProject = await Project.create({
        name: `${lead.company_name} – Implementation`,
        client: lead.company_name,
        budget: lead.estimated_budget || 0,
        status: 'PLANNING',
        start_date: start,
        deadline,
        progress: 0,
        tasks: [
          { id: cryptoId(), title: 'Kickoff meeting', done: false, created_at: new Date().toISOString() },
          { id: cryptoId(), title: 'Define scope & milestones', done: false, created_at: new Date().toISOString() },
          { id: cryptoId(), title: 'Sign SOW / contract', done: false, created_at: new Date().toISOString() }
        ],
        meetings: [],
        lead_id: lead.id,
        owner_id: req.user.id
      });
    }
  }

  await lead.save();
  res.json({ lead, project: createdProject });
};

function cryptoId() {
  return 't_' + Math.random().toString(36).slice(2, 10);
}

// DELETE /api/leads/:id
exports.remove = async (req, res) => {
  const lead = await Lead.findOne({ where: { id: req.params.id, owner_id: req.user.id } });
  if (!lead) return res.status(404).json({ message: 'Lead not found' });
  await lead.destroy();
  res.json({ ok: true });
};

exports._calculateMatchScore = calculateMatchScore;
exports._categoryFromScore = categoryFromScore;
