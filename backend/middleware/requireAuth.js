const jwt = require('jsonwebtoken');
const User = require('../models/UserModel.js');

module.exports = async function requireAuth(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please sign in to continue' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Your session is invalid or expired' });
  }

  const user = await User.findById(payload.id).select('_id name email');
  if (!user) return res.status(401).json({ message: 'Your session is no longer valid' });
  req.user = user;
  return next();
};
