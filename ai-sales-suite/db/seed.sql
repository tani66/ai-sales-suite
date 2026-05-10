-- Demo seed data. Run AFTER registering a user via the API
-- (or replace 'OWNER_UUID' with a real users.id).
-- Password for demo@example.com is 'Demo@1234' (bcrypt hash below).

INSERT INTO users (id, name, email, password_hash, role, expertise) VALUES
('11111111-1111-1111-1111-111111111111',
 'Demo User',
 'demo@example.com',
 '$2a$10$E8TfpSAfg0S0YHs.UM3v5e5b.0MvVOJ6mC0nA7p9D8s9b6pSe6Nfe',
 'admin',
 ARRAY['Web App','Mobile App','Dashboard','API','Analytics'])
ON CONFLICT (email) DO NOTHING;

INSERT INTO leads (company_name, niche, location, employees, estimated_budget, requirements, score, category, stage, owner_id) VALUES
('Northwind Robotics', 'Robotics', 'San Francisco', 220, 120000, ARRAY['Dashboard','API','Analytics'], 85, 'HOT', 'PROPOSAL', '11111111-1111-1111-1111-111111111111'),
('Atlas EdTech', 'EdTech', 'London', 90, 60000, ARRAY['LMS','Mobile App','Quizzes'], 62, 'WARM', 'CONTACTED', '11111111-1111-1111-1111-111111111111'),
('Sable Realty', 'Real Estate', 'Dubai', 60, 18000, ARRAY['Web App'], 35, 'COLD', 'NEW', '11111111-1111-1111-1111-111111111111'),
('Lumen Fintech', 'Fintech', 'New York', 1200, 220000, ARRAY['Payments','Dashboard','Mobile App'], 92, 'HOT', 'NEGOTIATION', '11111111-1111-1111-1111-111111111111');
