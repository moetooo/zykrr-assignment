/**
 * controllers/ticketController.js
 *
 * Thin HTTP layer. Calls the service, formats responses.
 * Contains no business logic.
 */

const { processTicket, listTickets } = require('../services/ticketService');

/**
 * POST /tickets/analyze
 * Analyzes a support ticket message and persists the result.
 */
async function analyzeTicket(req, res) {
  try {
    const { message } = req.body;
    const ticket = processTicket(message);

    return res.status(201).json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error('[analyzeTicket] Error:', error.message);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to analyze ticket. Please try again.',
    });
  }
}

/**
 * GET /tickets
 * Returns list of all analyzed tickets, latest first.
 */
async function getTickets(req, res) {
  try {
    const tickets = listTickets();
    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    console.error('[getTickets] Error:', error.message);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve tickets.',
    });
  }
}

module.exports = { analyzeTicket, getTickets };
