/**
 * db/database.js
 *
 * SQLite database setup using Node.js built-in node:sqlite (available Node 22.5+).
 * Synchronous API — no callbacks, no native compilation, no extra dependencies.
 */

// Suppress experimental warning for node:sqlite
process.removeAllListeners('warning');
process.on('warning', (w) => {
  if (w.name === 'ExperimentalWarning' && w.message.includes('SQLite')) return;
  console.warn(w);
});

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/tickets.db');

// Ensure the data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Create schema
db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    message     TEXT    NOT NULL,
    category    TEXT    NOT NULL,
    priority    TEXT    NOT NULL,
    urgency     INTEGER NOT NULL DEFAULT 0,
    confidence  REAL    NOT NULL DEFAULT 0.0,
    keywords    TEXT    NOT NULL DEFAULT '[]',
    signals     TEXT    NOT NULL DEFAULT '[]',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// --- Prepared statements ---

const insertTicket = db.prepare(
  'INSERT INTO tickets (message, category, priority, urgency, confidence, keywords, signals) VALUES (?, ?, ?, ?, ?, ?, ?)'
);

const selectAllTickets = db.prepare(
  'SELECT * FROM tickets ORDER BY created_at DESC LIMIT 100'
);

const selectTicketById = db.prepare(
  'SELECT * FROM tickets WHERE id = ?'
);

/**
 * Persist a new ticket analysis result.
 * @param {object} ticketData
 * @returns {object} inserted row with id
 */
function createTicket(ticketData) {
  const result = insertTicket.run(
    ticketData.message,
    ticketData.category,
    ticketData.priority,
    ticketData.urgency ? 1 : 0,
    ticketData.confidence,
    JSON.stringify(ticketData.keywords || []),
    JSON.stringify(ticketData.signals || [])
  );
  return getTicketById(result.lastInsertRowid);
}

/**
 * Retrieve all tickets, latest first. Parses JSON columns.
 * @returns {object[]}
 */
function getAllTickets() {
  const rows = selectAllTickets.all();
  return rows.map(deserialize);
}

/**
 * Get a single ticket by ID.
 * @param {number} id
 * @returns {object|null}
 */
function getTicketById(id) {
  const row = selectTicketById.get(id);
  return row ? deserialize(row) : null;
}


/**
 * Deserializes JSON string columns back to arrays/booleans.
 */
function deserialize(row) {
  return {
    ...row,
    urgency: row.urgency === 1,
    keywords: JSON.parse(row.keywords),
    signals: JSON.parse(row.signals),
  };
}

module.exports = { db, createTicket, getAllTickets, getTicketById };
