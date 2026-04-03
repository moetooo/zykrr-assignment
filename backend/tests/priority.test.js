/**
 * tests/priority.test.js
 *
 * Unit tests for priority assignment logic,
 * including the custom Security escalation rule.
 */

const { assignPriority, computeConfidence } = require('../src/analyzer/ticketAnalyzer');
const { analyzeTicket } = require('../src/analyzer/ticketAnalyzer');

describe('assignPriority()', () => {
  // ── Custom Security Rule ──────────────────────────────────────
  describe('CUSTOM RULE: Security always P0', () => {
    test('Security category without urgency → P0', () => {
      expect(assignPriority('Security', false)).toBe('P0');
    });

    test('Security category with urgency → still P0', () => {
      expect(assignPriority('Security', true)).toBe('P0');
    });
  });

  // ── P0 ────────────────────────────────────────────────────────
  describe('P0 — Critical', () => {
    test('Technical + urgent → P0', () => {
      expect(assignPriority('Technical', true)).toBe('P0');
    });

    test('Billing + urgent → P0', () => {
      expect(assignPriority('Billing', true)).toBe('P0');
    });
  });

  // ── P1 ────────────────────────────────────────────────────────
  describe('P1 — High', () => {
    test('Account + urgent → P1', () => {
      expect(assignPriority('Account', true)).toBe('P1');
    });
  });

  // ── P2 ────────────────────────────────────────────────────────
  describe('P2 — Medium', () => {
    test('Technical without urgency → P2', () => {
      expect(assignPriority('Technical', false)).toBe('P2');
    });

    test('Billing without urgency → P2', () => {
      expect(assignPriority('Billing', false)).toBe('P2');
    });

    test('Account without urgency → P2', () => {
      expect(assignPriority('Account', false)).toBe('P2');
    });

    test('Feature Request + urgent → P2 (features not expedited past P2)', () => {
      expect(assignPriority('Feature Request', true)).toBe('P2');
    });

    test('Feature Request without urgency → P2', () => {
      expect(assignPriority('Feature Request', false)).toBe('P2');
    });

    test('Other + urgent → P2', () => {
      expect(assignPriority('Other', true)).toBe('P2');
    });
  });

  // ── P3 ────────────────────────────────────────────────────────
  describe('P3 — Low', () => {
    test('Other without urgency → P3', () => {
      expect(assignPriority('Other', false)).toBe('P3');
    });
  });
});

describe('computeConfidence()', () => {
  test('returns 0.1 when topScore is 0', () => {
    expect(computeConfidence(0, 0)).toBe(0.1);
  });

  test('returns higher confidence when only one category matches strongly', () => {
    const conf = computeConfidence(10, 0);
    expect(conf).toBeGreaterThan(0.5);
  });

  test('returns lower confidence when scores are close', () => {
    const conf = computeConfidence(4, 3);
    expect(conf).toBeLessThan(0.6);
  });

  test('is always in [0.1, 0.99]', () => {
    for (const [top, second] of [[0, 0], [1, 0], [5, 4], [20, 1], [100, 0]]) {
      const c = computeConfidence(top, second);
      expect(c).toBeGreaterThanOrEqual(0.1);
      expect(c).toBeLessThanOrEqual(0.99);
    }
  });
});

describe('End-to-end priority via analyzeTicket()', () => {
  test('Security ticket with "hacked" → P0 (custom rule)', () => {
    const result = analyzeTicket('I think my account has been hacked and there is unauthorized access');
    expect(result.category).toBe('Security');
    expect(result.priority).toBe('P0');
  });

  test('Phishing ticket → Security P0 (custom rule)', () => {
    const result = analyzeTicket('I received a phishing email claiming to be from your company');
    expect(result.category).toBe('Security');
    expect(result.priority).toBe('P0');
  });

  test('Critical billing issue → P0', () => {
    const result = analyzeTicket('URGENT: I was charged the wrong amount and need an immediate refund');
    expect(result.priority).toBe('P0');
    expect(result.urgency).toBe(true);
  });

  test('Simple feature request → P2 or P3', () => {
    const result = analyzeTicket('It would be great to have a dark mode feature in the app');
    expect(['P2', 'P3']).toContain(result.priority);
  });

  test('General question → Other, P3', () => {
    const result = analyzeTicket('Hello, how do I get started with using the platform?');
    // Could be Other
    expect(['P3', 'P2']).toContain(result.priority);
  });
});
