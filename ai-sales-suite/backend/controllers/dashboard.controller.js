const { Lead, Project } = require('../models');

exports.stats = async (req, res) => {
  const where = { owner_id: req.user.id };
  const [leads, projects] = await Promise.all([
    Lead.findAll({ where }),
    Project.findAll({ where })
  ]);

  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.stage === 'WON').length;
  const conversionRate = totalLeads ? Math.round((wonLeads / totalLeads) * 100) : 0;
  const totalRevenue = projects.reduce((s, p) => s + (p.budget || 0), 0);
  const activeProjects = projects.filter(p => p.status !== 'COMPLETED').length;

  const distribution = {
    HOT: leads.filter(l => l.category === 'HOT').length,
    WARM: leads.filter(l => l.category === 'WARM').length,
    COLD: leads.filter(l => l.category === 'COLD').length
  };

  const stages = ['NEW', 'CONTACTED', 'PROPOSAL', 'NEGOTIATION', 'WON'].map(s => ({
    stage: s,
    count: leads.filter(l => l.stage === s).length
  }));

  res.json({
    totals: {
      total_revenue: totalRevenue,
      active_projects: activeProjects,
      total_leads: totalLeads,
      conversion_rate: conversionRate
    },
    lead_distribution: distribution,
    pipeline_by_stage: stages
  });
};
