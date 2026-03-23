const jwt = require('jsonwebtoken');
const config = require('../config/config');
module.exports = function authenticate(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ success: false, message: 'No token provided.' });
  try {
    req.user = jwt.verify(auth.split(' ')[1], config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};
