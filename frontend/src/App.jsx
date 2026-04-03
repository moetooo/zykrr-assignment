/**
 * App.jsx — Root application component
 *
 * State management, API calls, and layout orchestration.
 */

import React, { useState, useEffect, useCallback } from 'react';
import TicketForm from './components/TicketForm';
import ResultPanel from './components/ResultPanel';
import TicketTable from './components/TicketTable';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export default function App() {
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState(null);

  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);

  const [online, setOnline] = useState(true);

  // Load ticket history on mount
  const fetchTickets = useCallback(async () => {
    try {
      setTicketsLoading(true);
      const data = await apiGet('/tickets');
      setTickets(data.tickets || []);
      setOnline(true);
    } catch {
      setOnline(false);
    } finally {
      setTicketsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  async function handleSubmit(message) {
    setAnalyzing(true);
    setAnalyzeError(null);
    setResult(null);

    try {
      const data = await apiPost('/tickets/analyze', { message });
      setResult(data.ticket);
      setOnline(true);
      // Prepend new ticket to the list (avoids full refetch)
      setTickets(prev => [data.ticket, ...prev]);
    } catch (err) {
      setAnalyzeError(err.message || 'Failed to analyze ticket. Is the backend running?');
      setOnline(false);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">🎫</div>
          <div>
            <div className="brand-name">TicketAI</div>
            <div className="brand-tagline">Support Ticket Triage System</div>
          </div>
        </div>
        <div className="header-status" role="status" aria-live="polite">
          <div className={`status-dot ${online ? '' : 'offline'}`} aria-hidden="true" />
          {online ? 'Backend Connected' : 'Backend Offline'}
        </div>
      </header>

      {/* ── Main: Form + Result ── */}
      <main>
        <div className="main-grid">
          <TicketForm
            onSubmit={handleSubmit}
            loading={analyzing}
            error={analyzeError}
          />
          <ResultPanel
            result={result}
            loading={analyzing}
          />
        </div>

        {/* ── Ticket History Table ── */}
        <section aria-label="Ticket history">
          <TicketTable
            tickets={tickets}
            loading={ticketsLoading}
          />
        </section>
      </main>
    </div>
  );
}
