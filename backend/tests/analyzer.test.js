/**
 * tests/analyzer.test.js
 *
 * Unit tests for the ticket classification logic.
 */

const {
  normalize,
  classify,
  detectUrgency,
  analyzeTicket,
} = require('../src/analyzer/ticketAnalyzer');

describe('normalize()', () => {
  test('lowercases text', () => {
    expect(normalize('HELLO WORLD')).toBe('hello world');
  });

  test('collapses multiple spaces', () => {
    expect(normalize('hello   world')).toBe('hello world');
  });

  test('trims leading/trailing whitespace', () => {
    expect(normalize('  hello  ')).toBe('hello');
  });
});

describe('classify() — Category Detection', () => {
  test('classifies Billing tickets', () => {
    const { category } = classify('i was charged twice on my invoice this month');
    expect(category).toBe('Billing');
  });

  test('classifies Technical tickets', () => {
    const { category } = classify('the app keeps crashing with a 500 error');
    expect(category).toBe('Technical');
  });

  test('classifies Account tickets', () => {
    const { category } = classify('i forgot my password and cannot sign in');
    expect(category).toBe('Account');
  });

  test('classifies Feature Request tickets', () => {
    const { category } = classify('it would be great if you could add dark mode support');
    expect(category).toBe('Feature Request');
  });

  test('classifies Security tickets — custom rule', () => {
    const { category } = classify('i think my account was hacked and there is unauthorized access');
    expect(category).toBe('Security');
  });

  test('classifies Security tickets for data breach', () => {
    const { category } = classify('there appears to be a data breach compromising user data');
    expect(category).toBe('Security');
  });

  test('classifies Other for ambiguous tickets', () => {
    const { category } = classify('hello i have a question');
    expect(category).toBe('Other');
  });

  test('topScore is 0 for single generic word → Other', () => {
    const { category, topScore } = classify('hi');
    expect(category).toBe('Other');
    expect(topScore).toBe(0);
  });

  test('returns matched keywords for billing', () => {
    const { allMatched } = classify('my payment failed and i need a refund');
    expect(allMatched['Billing']).toContain('payment');
    expect(allMatched['Billing']).toContain('refund');
  });
});

describe('detectUrgency()', () => {
  test('detects "urgent" signal', () => {
    const { urgent } = detectUrgency('this is urgent please help');
    expect(urgent).toBe(true);
  });

  test('detects "asap" signal', () => {
    const { urgent } = detectUrgency('need this fixed asap');
    expect(urgent).toBe(true);
  });

  test('detects "blocking" signal', () => {
    const { urgent } = detectUrgency('this issue is blocking our team');
    expect(urgent).toBe(true);
  });

  test('returns not urgent for normal text', () => {
    const { urgent } = detectUrgency('i have a general question about pricing');
    expect(urgent).toBe(false);
  });

  test('returns matched urgency signals', () => {
    const { signals } = detectUrgency('this is urgent and critical');
    expect(signals).toContain('urgent');
    expect(signals).toContain('critical');
  });
});

describe('analyzeTicket() — Integration', () => {
  test('returns all expected fields', () => {
    const result = analyzeTicket('My invoice is wrong and I was overcharged');
    expect(result).toHaveProperty('category');
    expect(result).toHaveProperty('priority');
    expect(result).toHaveProperty('urgency');
    expect(result).toHaveProperty('confidence');
    expect(result).toHaveProperty('keywords');
    expect(result).toHaveProperty('signals');
  });

  test('throws on empty message', () => {
    expect(() => analyzeTicket('')).toThrow();
  });

  test('throws on non-string input', () => {
    expect(() => analyzeTicket(null)).toThrow();
    expect(() => analyzeTicket(42)).toThrow();
  });

  test('confidence is between 0.1 and 0.99', () => {
    const result = analyzeTicket('there is a bug in the payment system');
    expect(result.confidence).toBeGreaterThanOrEqual(0.1);
    expect(result.confidence).toBeLessThanOrEqual(0.99);
  });

  test('keywords is an array', () => {
    const result = analyzeTicket('My billing invoice has an error');
    expect(Array.isArray(result.keywords)).toBe(true);
  });
});
