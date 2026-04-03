/**
 * services/ticketService.js
 *
 * Orchestrates the analysis pipeline and database persistence.
 * Controllers call this layer; it knows nothing about HTTP.
 */

const { analyzeTicket } = require('../analyzer/ticketAnalyzer');
const { createTicket, getAllTickets } = require('../db/database');

/**
 * Analyze a support ticket message and persist the result.
 *
 * @param {string} message - Raw ticket text from user
 * @returns {object} Full ticket record as stored in DB
 */
function processTicket(message) {
  // Run NLP analysis
  const analysis = analyzeTicket(message.trim());

  // Persist to database
  const ticket = createTicket({
    message: message.trim(),
    category: analysis.category,
    priority: analysis.priority,
    urgency: analysis.urgency ? 1 : 0,
    confidence: analysis.confidence,
    keywords: analysis.keywords,
    signals: analysis.signals,
  });

  return ticket;
}

/**
 * Retrieve all tickets, most recent first.
 *
 * @returns {object[]}
 */
function listTickets() {
  return getAllTickets();
}

module.exports = { processTicket, listTickets };
