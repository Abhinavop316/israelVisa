const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { requireAdmin } = require('../middleware/adminAuth');

// Admin login route
router.post("/login", adminController.adminLogin);
router.post('/logout', requireAdmin, adminController.adminLogout);

module.exports = router;
