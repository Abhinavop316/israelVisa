const adminModel = require('../models/admin.model');
const { issueAdminToken, revokeAdminToken } = require('../middleware/adminAuth');

exports.adminLogin = async (req, res) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  const envUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
  const envPassword = process.env.ADMIN_PASSWORD || 'admin123';
  let authenticated = username.toLowerCase() === envUsername.toLowerCase() && password === envPassword;

  if (!authenticated) {
    try {
      const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const dbAdmin = await adminModel.findOne({ username: { $regex: `^${escapedUsername}$`, $options: 'i' } });
      authenticated = Boolean(dbAdmin && dbAdmin.password === password);
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('Admin account lookup unavailable:', error.message);
      }
    }
  }

  if (!authenticated) {
    return res.status(401).json({ success: false, message: 'Invalid admin credentials. Please check your username and password.' });
  }

  const token = issueAdminToken(username);
  return res.status(200).json({ success: true, message: 'Admin authentication successful.', token });
};

exports.adminLogout = (req, res) => {
  revokeAdminToken(req.adminToken);
  return res.status(200).json({ success: true, message: 'Admin session closed.' });
};
