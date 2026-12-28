const crypto = require('crypto');

const sessions = new Map();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function issueAdminToken(username) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { username, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function revokeAdminToken(token) {
  if (token) sessions.delete(token);
}

function requireAdmin(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+([a-f0-9]{64})$/i);
  const token = match?.[1];
  const session = token && sessions.get(token);

  if (!session || session.expiresAt <= Date.now()) {
    if (token) sessions.delete(token);
    return res.status(401).json({ success: false, message: 'Admin session expired. Please sign in again.' });
  }

  req.admin = { username: session.username };
  req.adminToken = token;
  return next();
}

module.exports = { issueAdminToken, revokeAdminToken, requireAdmin };
