const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isEmail, isNonEmptyString, normalize, validate } = require('../middleware/validate');

router.post(
  '/register',
  validate([
    (req) => ({
      ok: isNonEmptyString(req.body?.name, { min: 2, max: 80 }),
      message: 'Name must be between 2 and 80 characters'
    }),
    (req) => ({
      ok: isEmail(req.body?.email),
      message: 'A valid email is required'
    }),
    (req) => ({
      ok: isNonEmptyString(req.body?.password, { min: 6, max: 100 }),
      message: 'Password must be at least 6 characters'
    }),
    (req) => ({
      ok: isNonEmptyString(req.body?.city, { min: 2, max: 80 }),
      message: 'City is required'
    })
  ]),
  async (req, res) => {
  try {
    const name = normalize(req.body.name);
    const email = normalize(req.body.email).toLowerCase();
    const password = req.body.password;
    const city = normalize(req.body.city);
    const area = normalize(req.body.area || '');
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({ name, email, password: hashedPassword, city, area });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, _id: user._id, name: user.name, email: user.email, city: user.city, area: user.area, points: user.points, trustScore: user.trustScore, role: user.role } });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post(
  '/login',
  validate([
    (req) => ({
      ok: isEmail(req.body?.email),
      message: 'A valid email is required'
    }),
    (req) => ({
      ok: isNonEmptyString(req.body?.password, { min: 1, max: 100 }),
      message: 'Password is required'
    })
  ]),
  async (req, res) => {
  try {
    const email = normalize(req.body.email).toLowerCase();
    const password = req.body.password;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, _id: user._id, name: user.name, email: user.email, city: user.city, area: user.area, points: user.points, trustScore: user.trustScore, role: user.role } });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;
