const COMPANIES = [
  { name: 'Northwind Robotics', niche: 'Robotics', location: 'San Francisco', employees: 220, website: 'northwind-robotics.com' },
  { name: 'Helix Biotech', niche: 'Biotech', location: 'Boston', employees: 540, website: 'helixbio.com' },
  { name: 'Lumen Fintech', niche: 'Fintech', location: 'New York', employees: 1200, website: 'lumenfin.com' },
  { name: 'Atlas EdTech', niche: 'EdTech', location: 'London', employees: 90, website: 'atlasedu.com' },
  { name: 'Vertex SaaS', niche: 'SaaS', location: 'Berlin', employees: 75, website: 'vertex-saas.io' },
  { name: 'Quanta Logistics', niche: 'Logistics', location: 'Singapore', employees: 1800, website: 'quanta-log.sg' },
  { name: 'Nimbus Cloud', niche: 'Cloud', location: 'Seattle', employees: 410, website: 'nimbuscloud.com' },
  { name: 'Pulse Healthcare', niche: 'Healthcare', location: 'Chicago', employees: 320, website: 'pulsehc.com' },
  { name: 'Mosaic Retail', niche: 'Retail', location: 'Toronto', employees: 600, website: 'mosaicretail.ca' },
  { name: 'Forge Manufacturing', niche: 'Manufacturing', location: 'Detroit', employees: 980, website: 'forgemfg.com' },
  { name: 'Cascade AgriTech', niche: 'AgriTech', location: 'Amsterdam', employees: 130, website: 'cascade-ag.nl' },
  { name: 'Polaris Energy', niche: 'Energy', location: 'Houston', employees: 2200, website: 'polaris-energy.com' },
  { name: 'Aether Gaming', niche: 'Gaming', location: 'Tokyo', employees: 240, website: 'aethergames.jp' },
  { name: 'Sable Realty', niche: 'Real Estate', location: 'Dubai', employees: 60, website: 'sablerealty.ae' },
  { name: 'Kindred Media', niche: 'Media', location: 'Los Angeles', employees: 410, website: 'kindredmedia.com' },
  { name: 'Onyx Cybersecurity', niche: 'Cybersecurity', location: 'Tel Aviv', employees: 180, website: 'onyxsec.io' },
  { name: 'Bristle E-commerce', niche: 'E-commerce', location: 'Mumbai', employees: 350, website: 'bristleshop.in' },
  { name: 'Verdant Sustainability', niche: 'GreenTech', location: 'Stockholm', employees: 95, website: 'verdant.se' },
  { name: 'Orbit Travel', niche: 'Travel', location: 'Paris', employees: 220, website: 'orbittravel.fr' },
  { name: 'Stratus Insurance', niche: 'Insurance', location: 'Zurich', employees: 1400, website: 'stratus-ins.ch' }
];

function searchCompanies({ niche = '', location = '' }) {
  const n = niche.trim().toLowerCase();
  const l = location.trim().toLowerCase();
  return COMPANIES.filter(c => {
    const matchN = !n || c.niche.toLowerCase().includes(n) || c.name.toLowerCase().includes(n);
    const matchL = !l || c.location.toLowerCase().includes(l);
    return matchN && matchL;
  }).map(c => ({
    ...c,
    contact_name: 'Decision Maker',
    contact_email: `contact@${c.website}`,
    contact_phone: '+1-555-0' + Math.floor(100 + Math.random() * 900),
    estimated_budget: 20000 + Math.floor(Math.random() * 180000),
    requirements: pickRequirements(c.niche)
  }));
}

function pickRequirements(niche) {
  const map = {
    Fintech: ['Payments', 'KYC', 'Dashboard', 'Mobile App'],
    SaaS: ['Multi-tenant', 'Billing', 'Analytics', 'API'],
    EdTech: ['LMS', 'Video Streaming', 'Quizzes', 'Mobile App'],
    Healthcare: ['HIPAA', 'EHR', 'Telemedicine', 'Scheduling'],
    Retail: ['POS', 'Inventory', 'E-commerce', 'CRM'],
    Logistics: ['Route Optimisation', 'Tracking', 'Fleet', 'Mobile App'],
    Cloud: ['IaC', 'Monitoring', 'Auto-scaling', 'Security'],
    Cybersecurity: ['SIEM', 'IAM', 'Audit Logs', 'Compliance'],
    Manufacturing: ['IoT', 'OEE Dashboard', 'MES', 'Quality'],
    AgriTech: ['IoT Sensors', 'Yield Forecast', 'Mobile App', 'Reports']
  };
  const fallback = ['Web App', 'Mobile App', 'Dashboard', 'API Integrations'];
  const list = map[niche] || fallback;
  const shuffled = [...list].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 2 + Math.floor(Math.random() * 3));
}

module.exports = { searchCompanies, COMPANIES };
