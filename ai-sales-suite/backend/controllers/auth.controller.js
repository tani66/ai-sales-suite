const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, expertise: u.expertise };
}

exports.register = async (req, res) => {
  const { name, email, password, expertise = [] } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ message: 'name, email, password required' });

  const exists = await User.findOne({ where: { email } });
  if (exists) return res.status(409).json({ message: 'Email already registered' });

  const password_hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password_hash, expertise });
  const token = signToken(user);
  res.status(201).json({ token, user: publicUser(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: 'email and password required' });

  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
};

exports.me = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};
