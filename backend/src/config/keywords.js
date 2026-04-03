/**
 * config/keywords.js
 *
 * Config-driven keyword rules for ticket classification.
 * Each category has a list of { term, weight } objects.
 * Weight indicates how strongly a term signals that category.
 *
 * Priority modifiers and urgency signals are also defined here
 * so the entire NLP behaviour can be adjusted without touching logic.
 */

const CATEGORIES = {
  Billing: [
    { term: 'invoice', weight: 3 },
    { term: 'payment', weight: 3 },
    { term: 'charge', weight: 3 },
    { term: 'charged', weight: 3 },
    { term: 'bill', weight: 3 },
    { term: 'billing', weight: 3 },
    { term: 'refund', weight: 3 },
    { term: 'subscription', weight: 2 },
    { term: 'overcharged', weight: 3 },
    { term: 'price', weight: 2 },
    { term: 'pricing', weight: 2 },
    { term: 'credit card', weight: 3 },
    { term: 'debit', weight: 2 },
    { term: 'plan', weight: 1 },
    { term: 'receipt', weight: 3 },
    { term: 'transaction', weight: 3 },
    { term: 'fee', weight: 2 },
    { term: 'cost', weight: 1 },
    { term: 'owe', weight: 2 },
    { term: 'due', weight: 1 },
    { term: 'auto-renew', weight: 2 },
    { term: 'auto renew', weight: 2 },
  ],

  Technical: [
    { term: 'error', weight: 3 },
    { term: 'bug', weight: 3 },
    { term: 'crash', weight: 3 },
    { term: 'not working', weight: 3 },
    { term: 'broken', weight: 3 },
    { term: 'down', weight: 2 },
    { term: 'outage', weight: 3 },
    { term: '500', weight: 2 },
    { term: '404', weight: 2 },
    { term: 'api', weight: 2 },
    { term: 'timeout', weight: 3 },
    { term: 'slow', weight: 2 },
    { term: 'performance', weight: 2 },
    { term: 'integration', weight: 2 },
    { term: 'server', weight: 2 },
    { term: 'database', weight: 2 },
    { term: 'login', weight: 1 },
    { term: 'cannot connect', weight: 3 },
    { term: 'connection failed', weight: 3 },
    { term: 'install', weight: 2 },
    { term: 'update', weight: 1 },
    { term: 'loading', weight: 2 },
    { term: 'failed', weight: 2 },
    { term: 'freeze', weight: 2 },
    { term: 'stuck', weight: 2 },
  ],

  Account: [
    { term: 'account', weight: 2 },
    { term: 'profile', weight: 2 },
    { term: 'username', weight: 3 },
    { term: 'password', weight: 2 },
    { term: 'reset password', weight: 3 },
    { term: 'forgot password', weight: 3 },
    { term: 'email', weight: 1 },
    { term: 'sign in', weight: 2 },
    { term: 'sign up', weight: 2 },
    { term: 'login', weight: 2 },
    { term: 'register', weight: 2 },
    { term: 'access', weight: 1 },
    { term: 'permission', weight: 2 },
    { term: 'locked', weight: 3 },
    { term: 'locked out', weight: 3 },
    { term: 'verify', weight: 2 },
    { term: 'verification', weight: 2 },
    { term: '2fa', weight: 3 },
    { term: 'two factor', weight: 3 },
    { term: 'delete account', weight: 3 },
    { term: 'cancel account', weight: 3 },
    { term: 'merge account', weight: 2 },
  ],

  'Feature Request': [
    { term: 'feature', weight: 3 },
    { term: 'add', weight: 1 },
    { term: 'support for', weight: 2 },
    { term: 'request', weight: 2 },
    { term: 'suggestion', weight: 3 },
    { term: 'suggest', weight: 3 },
    { term: 'would be great', weight: 3 },
    { term: 'would love', weight: 3 },
    { term: 'wish', weight: 2 },
    { term: 'enhancement', weight: 3 },
    { term: 'please add', weight: 3 },
    { term: 'could you add', weight: 3 },
    { term: 'i want', weight: 1 },
    { term: 'roadmap', priority: 2 },
    { term: 'integrate', weight: 1 },
    { term: 'export', weight: 1 },
    { term: 'import', weight: 1 },
    { term: 'dark mode', weight: 2 },
    { term: 'notification', weight: 1 },
    { term: 'improve', weight: 1 },
  ],

  /**
   * CUSTOM RULE: Security Category
   *
   * Rationale: Security incidents (breaches, unauthorized access, phishing)
   * require immediate human escalation. A false negative (missing a real
   * security incident) is far more costly than a false positive. Therefore,
   * any security-signal ticket is ALWAYS elevated to P0, overriding all
   * other priority logic. This ensures no security report ever slips through
   * as a lower-priority ticket.
   */
  Security: [
    { term: 'hacked', weight: 5 },
    { term: 'hack', weight: 4 },
    { term: 'breach', weight: 5 },
    { term: 'data breach', weight: 5 },
    { term: 'unauthorized', weight: 4 },
    { term: 'unauthorized access', weight: 5 },
    { term: 'suspicious', weight: 3 },
    { term: 'suspicious activity', weight: 4 },
    { term: 'phishing', weight: 5 },
    { term: 'malware', weight: 5 },
    { term: 'ransomware', weight: 5 },
    { term: 'vulnerability', weight: 4 },
    { term: 'exploit', weight: 4 },
    { term: 'leaked', weight: 4 },
    { term: 'data leak', weight: 5 },
    { term: 'compromised', weight: 5 },
    { term: 'stolen', weight: 4 },
    { term: 'identity theft', weight: 5 },
    { term: 'fraud', weight: 4 },
    { term: 'fraudulent', weight: 4 },
    { term: 'security issue', weight: 4 },
    { term: 'security breach', weight: 5 },
    { term: 'not me', weight: 2 },
    { term: 'someone else', weight: 2 },
  ],
};

const URGENCY_SIGNALS = [
  'urgent', 'urgently', 'asap', 'as soon as possible',
  'immediately', 'critical', 'emergency', 'right now',
  'serious', 'severely', 'blocking', 'blocked',
  'cannot work', 'production down', 'site is down',
  'deadline', 'time sensitive', 'high priority',
  'escalate', 'need help now', 'very important',
];

/**
 * Priority matrix:
 * Security category → always P0 (custom rule)
 * Otherwise uses urgency + category combination
 */
const PRIORITY_MATRIX = {
  Security: 'P0', // custom rule - always highest
};

const PRIORITY_RULES = [
  // { condition, priority }
  { categories: ['Technical', 'Billing'], urgency: true, priority: 'P0' },
  { categories: ['Account'], urgency: true, priority: 'P1' },
  { categories: ['Technical', 'Billing'], urgency: false, priority: 'P2' },
  { categories: ['Account', 'Feature Request'], urgency: false, priority: 'P2' },
  { categories: ['Feature Request'], urgency: true, priority: 'P2' },
  { categories: ['Other'], urgency: true, priority: 'P2' },
  { categories: ['Other'], urgency: false, priority: 'P3' },
];

module.exports = { CATEGORIES, URGENCY_SIGNALS, PRIORITY_MATRIX, PRIORITY_RULES };
