const express = require("express");

const router = express.Router();

const clientController = require("../controllers/client.controller");
const { requireAdmin } = require('../middleware/adminAuth');

// Public applicant status lookup.
router.post("/get-client", clientController.getAClients);

// Admin application management.
router.get('/clients', requireAdmin, clientController.listClients);
router.post('/clients', requireAdmin, clientController.createClient);
router.put('/clients/:id', requireAdmin, clientController.editClient);
router.delete('/clients/:id', requireAdmin, clientController.deleteClient);

module.exports = router;
