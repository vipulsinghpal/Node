const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/config');
const store = require('../store/inMemoryStore');

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields required.' });
    if (store.findUserByEmail(email)) return res.status(409).json({ success: false, message: 'Email already registered.' });
    const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
    const user = store.createUser({ name, email, passwordHash });
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    res.status(201).json({ success: true, data: { token, user } });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = store.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    const { passwordHash, ...safeUser } = user;
    const token = jwt.sign({ id: safeUser.id, email: safeUser.email, name: safeUser.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    res.status(200).json({ success: true, data: { token, user: safeUser } });
  } catch (err) { next(err); }
}

module.exports = { register, login };
