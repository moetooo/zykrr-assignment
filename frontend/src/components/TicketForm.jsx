/**
 * components/TicketForm.jsx
 *
 * Support ticket submission form with character counter,
 * loading state, and error display.
 */

import React, { useState } from 'react';

const MAX_LENGTH = 5000;
const MIN_LENGTH = 5;

const PLACEHOLDER = `Describe your issue in detail...

Examples:
• "I was charged twice this month and need a refund urgently"  
• "The app keeps crashing with a 500 error when I try to log in"
• "I think my account has been hacked — unauthorized access detected"
• "Could you add dark mode to the dashboard? It would be great"`;

export default function TicketForm({ onSubmit, loading, error }) {
  const [message, setMessage] = useState('');

  const charCount = message.length;
  const counterClass =
    charCount > MAX_LENGTH * 0.9 ? 'char-counter danger'
    : charCount > MAX_LENGTH * 0.75 ? 'char-counter warn'
    : 'char-counter';

  function handleSubmit(e) {
    e.preventDefault();
    if (message.trim().length >= MIN_LENGTH && !loading) {
      onSubmit(message.trim());
    }
  }

  const canSubmit = message.trim().length >= MIN_LENGTH && message.length <= MAX_LENGTH && !loading;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-icon">📝</span>
        <div>
          <div className="card-title">Submit Support Ticket</div>
          <div className="card-subtitle">Analyzed instantly using local NLP</div>
        </div>
      </div>

      {error && (
        <div className="error-toast" role="alert" id="form-error">
          <span className="error-toast-icon">⚠️</span>
          <span className="error-toast-msg">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="ticket-message">
            Ticket Message
          </label>
          <textarea
            id="ticket-message"
            className="textarea"
            placeholder={PLACEHOLDER}
            value={message}
            onChange={e => setMessage(e.target.value)}
            disabled={loading}
            maxLength={MAX_LENGTH}
            aria-describedby="char-count"
            aria-required="true"
          />
          <div
            id="char-count"
            className={counterClass}
            aria-live="polite"
          >
            {charCount.toLocaleString()} / {MAX_LENGTH.toLocaleString()} characters
          </div>
        </div>

        <button
          id="submit-ticket-btn"
          type="submit"
          className="btn btn-primary btn-full"
          disabled={!canSubmit}
          aria-busy={loading}
        >
          {loading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              Analyzing…
            </>
          ) : (
            <>
              <span aria-hidden="true">🔍</span>
              Analyze Ticket
            </>
          )}
        </button>
      </form>
    </div>
  );
}
