/**
 * components/ResultPanel.jsx
 *
 * Displays the analysis result for the most recently submitted ticket.
 * Shows category, priority, urgency, confidence bar, keywords, and signals.
 * Includes a special Security alert banner for the custom rule.
 */

import React from 'react';
import { PriorityBadge, CategoryBadge, UrgencyBadge } from './StatusBadge';

function SkeletonLoader() {
  return (
    <div aria-busy="true" aria-label="Analyzing ticket…">
      <div className="skeleton skeleton-row" style={{ width: '70%', height: '18px', marginBottom: '1.25rem' }} />
      <div className="result-grid">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="result-item">
            <div className="skeleton skeleton-row" style={{ width: '50%', height: '10px', marginBottom: '0.5rem' }} />
            <div className="skeleton skeleton-row" style={{ width: '80%', height: '16px' }} />
          </div>
        ))}
      </div>
      <div className="skeleton skeleton-row" style={{ width: '100%', height: '10px', marginBottom: '0.5rem' }} />
      <div className="skeleton skeleton-row" style={{ width: '60%', height: '10px' }} />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="result-empty">
      <div className="result-empty-icon">🤖</div>
      <p className="result-empty-text">
        Submit a ticket above to see<br />the AI analysis results here.
      </p>
    </div>
  );
}

export default function ResultPanel({ result, loading }) {
  return (
    <div className="card result-panel">
      <div className="card-header">
        <span className="card-icon">🧠</span>
        <div>
          <div className="card-title">Analysis Result</div>
          <div className="card-subtitle">Local NLP classification output</div>
        </div>
      </div>

      {loading && <SkeletonLoader />}

      {!loading && !result && <EmptyState />}

      {!loading && result && (
        <>
          {/* Custom Security Rule Alert Banner */}
          {result.category === 'Security' && (
            <div className="security-alert" role="alert" id="security-alert">
              <span className="security-alert-icon">🚨</span>
              <div className="security-alert-text">
                <strong>Security Incident Detected</strong>
                <span>
                  This ticket has been automatically escalated to P0 due to security signals.
                  Custom rule: all security incidents bypass normal priority scoring.
                </span>
              </div>
            </div>
          )}

          {/* Result Grid */}
          <div className="result-grid">
            <div className="result-item" id="result-category">
              <div className="result-label">Category</div>
              <CategoryBadge category={result.category} />
            </div>

            <div className="result-item" id="result-priority">
              <div className="result-label">Priority</div>
              <PriorityBadge priority={result.priority} />
            </div>

            <div className="result-item" id="result-urgency">
              <div className="result-label">Urgency</div>
              <UrgencyBadge urgency={result.urgency} />
            </div>

            <div className="result-item" id="result-confidence">
              <div className="result-label">Confidence</div>
              <div className="confidence-bar-wrap">
                <div className="confidence-track" role="progressbar"
                  aria-valuenow={Math.round(result.confidence * 100)}
                  aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className="confidence-fill"
                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                  />
                </div>
                <span className="confidence-value">
                  {Math.round(result.confidence * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Keywords */}
          {result.keywords?.length > 0 && (
            <div className="keywords-section" id="result-keywords">
              <div className="keywords-title">Matched Keywords</div>
              <div className="keywords-list">
                {result.keywords.map(kw => (
                  <span key={kw} className="keyword-chip">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Signals */}
          {result.signals?.length > 0 && (
            <div className="keywords-section" id="result-signals">
              <div className="keywords-title">Detection Signals</div>
              <div className="keywords-list">
                {result.signals.map(s => (
                  <span key={s} className="keyword-chip" style={{
                    background: 'rgba(99,102,241,0.07)',
                    borderColor: 'rgba(99,102,241,0.15)',
                    color: 'var(--text-secondary)'
                  }}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
