-- AI Sales & Project Intelligence Suite
-- Manual schema (Sequelize will also auto-create via sync({alter:true}))

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role  AS ENUM ('admin', 'sales', 'manager');
CREATE TYPE lead_cat   AS ENUM ('HOT', 'WARM', 'COLD');
CREATE TYPE lead_stage AS ENUM ('NEW', 'CONTACTED', 'PROPOSAL', 'NEGOTIATION', 'WON');
CREATE TYPE proj_stat  AS ENUM ('PLANNING', 'IN_PROGRESS', 'REVIEW', 'COMPLETED');

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'sales',
  expertise TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  niche VARCHAR(100),
  location VARCHAR(255),
  website VARCHAR(255),
  employees INTEGER DEFAULT 0,
  estimated_budget INTEGER DEFAULT 0,
  requirements TEXT[] DEFAULT '{}',
  score INTEGER DEFAULT 0,
  category lead_cat DEFAULT 'COLD',
  stage lead_stage DEFAULT 'NEW',
  notes TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  client VARCHAR(255),
  budget INTEGER DEFAULT 0,
  status proj_stat DEFAULT 'PLANNING',
  start_date DATE DEFAULT CURRENT_DATE,
  deadline DATE,
  progress INTEGER DEFAULT 0,
  tasks JSONB DEFAULT '[]'::jsonb,
  meetings JSONB DEFAULT '[]'::jsonb,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_owner_stage ON leads(owner_id, stage);
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
