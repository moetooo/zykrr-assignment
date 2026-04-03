/**
 * components/TicketTable.jsx
 *
 * Sortable table showing previously analyzed tickets, latest first.
 * Supports sorting by any column and shows loading/empty states.
 */

import React, { useState, useMemo } from 'react';
import { PriorityBadge, CategoryBadge, UrgencyBadge } from './StatusBadge';

function formatDate(dateStr) {
  // SQLite CURRENT_TIMESTAMP returns UTC without a timezone marker
  // e.g. "2026-04-03 04:37:00" — we must tell the browser it's UTC
  // so it converts to the user's local timezone for display.
  const iso = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
  const utc = iso.endsWith('Z') ? iso : iso + 'Z';
  const d = new Date(utc);
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const COLUMNS = [
  { key: 'created_at', label: 'Time', sortable: true },
  { key: 'message',    label: 'Message', sortable: false },
  { key: 'category',   label: 'Category', sortable: true },
  { key: 'priority',   label: 'Priority', sortable: true },
  { key: 'urgency',    label: 'Urgency', sortable: true },
  { key: 'confidence', label: 'Confidence', sortable: true },
];

function TableSkeleton() {
  return (
    <tbody>
      {[...Array(4)].map((_, i) => (
        <tr key={i}>
          {COLUMNS.map(c => (
            <td key={c.key}>
              <div className="skeleton" style={{ height: 12, width: '80%', borderRadius: 4 }} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export default function TicketTable({ tickets, loading }) {
  const [sortKey, setSortKey] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const sorted = useMemo(() => {
    if (!tickets?.length) return [];
    return [...tickets].sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === 'priority') {
        // P0 < P1 < P2 < P3
        av = parseInt(av.slice(1));
        bv = parseInt(bv.slice(1));
      } else if (sortKey === 'urgency') {
        av = av ? 1 : 0;
        bv = bv ? 1 : 0;
      } else if (typeof av === 'string') {
        av = av.toLowerCase();
        bv = bv.toLowerCase();
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [tickets, sortKey, sortDir]);

  return (
    <div>
      <div className="section-header">
        <div className="section-title">
          <span>📋</span>
          <span>Recent Tickets</span>
        </div>
        <span className="section-count" id="ticket-count">
          {loading ? '…' : `${tickets?.length ?? 0} tickets`}
        </span>
      </div>

      <div className="table-container">
        <table id="tickets-table" aria-label="Analyzed tickets">
          <thead>
            <tr>
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  className={col.sortable && sortKey === col.key ? 'active-sort' : ''}
                  style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                  aria-sort={col.sortable && sortKey === col.key
                    ? (sortDir === 'asc' ? 'ascending' : 'descending')
                    : undefined}
                >
                  {col.label}
                  {col.sortable && (
                    <span className="sort-indicator" aria-hidden="true">
                      {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          {loading ? (
            <TableSkeleton />
          ) : sorted.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={COLUMNS.length}>
                  <div className="empty-state">
                    <div className="empty-state-icon">📭</div>
                    <p>No tickets yet — submit one above to get started!</p>
                  </div>
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {sorted.map(ticket => (
                <tr key={ticket.id} id={`ticket-row-${ticket.id}`}>
                  <td className="td-time">{formatDate(ticket.created_at)}</td>
                  <td className="td-message" title={ticket.message}>{ticket.message}</td>
                  <td><CategoryBadge category={ticket.category} /></td>
                  <td><PriorityBadge priority={ticket.priority} /></td>
                  <td><UrgencyBadge urgency={ticket.urgency} /></td>
                  <td>
                    <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.82rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                      {Math.round(ticket.confidence * 100)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
