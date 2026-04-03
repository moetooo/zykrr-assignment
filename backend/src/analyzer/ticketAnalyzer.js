/**
 * analyzer/ticketAnalyzer.js
 *
 * Core NLP / heuristic classification engine.
 * All logic is config-driven via src/config/keywords.js.
 *
 * Pipeline:
 *  1. Normalize text
 *  2. Score each category by keyword matching (weighted)
 *  3. Select winning category
 *  4. Apply custom Security override rule (always P0)
 *  5. Detect urgency signals
 *  6. Assign priority via rules matrix
 *  7. Compute confidence score
 *  8. Extract matched keyword signals
 */

const { CATEGORIES, URGENCY_SIGNALS, PRIORITY_MATRIX, PRIORITY_RULES } = require('../config/keywords');

/**
 * Normalize text: lowercase, collapse whitespace.
 * @param {string} text
 * @returns {string}
 */
function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Score a piece of text against a set of keyword rules.
 * Uses substring matching so multi-word terms work correctly.
 *
 * @param {string} normalizedText
 * @param {{ term: string, weight: number }[]} keywordRules
 * @returns {{ score: number, matched: string[] }}
 */
function scoreCategory(normalizedText, keywordRules) {
  let score = 0;
  const matched = [];

  for (const { term, weight = 1 } of keywordRules) {
    if (normalizedText.includes(term)) {
      score += weight;
      matched.push(term);
    }
  }

  return { score, matched };
}

/**
 * Classify a ticket message into a category.
 *
 * @param {string} normalizedText
 * @returns {{ category: string, scores: object, allMatched: object }}
 */
function classify(normalizedText) {
  const scores = {};
  const allMatched = {};

  for (const [category, rules] of Object.entries(CATEGORIES)) {
    const { score, matched } = scoreCategory(normalizedText, rules);
    scores[category] = score;
    allMatched[category] = matched;
  }

  // Sort categories by score descending
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const [[topCategory, topScore], [, secondScore] = ['', 0]] = sorted;

  const category = topScore === 0 ? 'Other' : topCategory;

  return { category, topScore, secondScore, scores, allMatched };
}

/**
 * Detect urgency: returns true if any urgency signal found in text.
 *
 * @param {string} normalizedText
 * @returns {{ urgent: boolean, signals: string[] }}
 */
function detectUrgency(normalizedText) {
  const signals = URGENCY_SIGNALS.filter(s => normalizedText.includes(s));
  return { urgent: signals.length > 0, signals };
}

/**
 * Assign priority based on category + urgency.
 * Custom rule: Security category is ALWAYS P0.
 *
 * @param {string} category
 * @param {boolean} urgent
 * @returns {string} priority (P0–P3)
 */
function assignPriority(category, urgent) {
  // Custom Security override — always P0 regardless of urgency
  if (PRIORITY_MATRIX[category]) {
    return PRIORITY_MATRIX[category];
  }

  for (const rule of PRIORITY_RULES) {
    if (rule.categories.includes(category) && rule.urgency === urgent) {
      return rule.priority;
    }
  }

  return 'P3'; // safe fallback
}

/**
 * Compute a confidence score in range [0.1, 0.99].
 * Based on ratio of top score to (top + second), with a penalty
 * for very low absolute scores.
 *
 * @param {number} topScore
 * @param {number} secondScore
 * @returns {number}
 */
function computeConfidence(topScore, secondScore) {
  if (topScore === 0) return 0.1;

  const denominator = topScore + (secondScore || 0);
  const raw = denominator === 0 ? 0.5 : topScore / denominator;

  // Scale: top score < 3 = lower confidence ceiling
  const absolutePenalty = Math.min(1, topScore / 6);
  const confidence = raw * absolutePenalty;

  return parseFloat(Math.min(0.99, Math.max(0.1, confidence)).toFixed(2));
}

/**
 * Main analysis entry point.
 *
 * @param {string} message - Raw ticket message
 * @returns {{
 *   category: string,
 *   priority: string,
 *   urgency: boolean,
 *   confidence: number,
 *   keywords: string[],
 *   signals: string[]
 * }}
 */
function analyzeTicket(message) {
  if (!message || typeof message !== 'string') {
    throw new Error('Message must be a non-empty string');
  }

  const normalizedText = normalize(message);

  // 1. Classify
  const { category, topScore, secondScore, allMatched } = classify(normalizedText);

  // 2. Urgency detection
  const { urgent, signals: urgencySignals } = detectUrgency(normalizedText);

  // 3. Priority (with custom Security override)
  const priority = assignPriority(category, urgent);

  // 4. Confidence
  const confidence = computeConfidence(topScore, secondScore);

  // 5. Collect all matched keywords as signals
  const matchedForCategory = allMatched[category] || [];
  const keywords = [...new Set([...matchedForCategory])];
  const signals = [
    ...keywords.map(k => `keyword:${k}`),
    ...urgencySignals.map(s => `urgency:${s}`),
  ];

  return {
    category,
    priority,
    urgency: urgent,
    confidence,
    keywords,
    signals,
  };
}

module.exports = {
  analyzeTicket,
  // Exported for unit testing
  normalize,
  classify,
  detectUrgency,
  assignPriority,
  computeConfidence,
};
