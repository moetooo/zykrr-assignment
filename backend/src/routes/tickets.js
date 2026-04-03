/**
 * routes/tickets.js
 *
 * Express router for ticket endpoints.
 */

const express = require('express');
const router = express.Router();
const { analyzeTicket, getTickets } = require('../controllers/ticketController');
const { validateAnalyzeRequest } = require('../middleware/validation');

// POST /tickets/analyze
router.post('/analyze', validateAnalyzeRequest, analyzeTicket);

// GET /tickets
router.get('/', getTickets);

module.exports = router;
