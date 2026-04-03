/**
 * components/StatusBadge.jsx
 *
 * Reusable badge for priority, category, and urgency display.
 */

import React from 'react';

const PRIORITY_LABELS = {
  P0: '🔴 P0 Critical',
  P1: '🟠 P1 High',
  P2: '🟡 P2 Medium',
  P3: '🟢 P3 Low',
};

const CATEGORY_ICONS = {
  Billing: '💳',
  Technical: '⚙️',
  Account: '👤',
  'Feature Request': '✨',
  Security: '🔐',
  Other: '📋',
};

export function PriorityBadge({ priority }) {
  const cls = `badge badge-${priority?.toLowerCase()}`;
  return (
    <span className={cls} title={`Priority: ${priority}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const key = category?.toLowerCase().replace(' ', '-').replace(' ', '-');
  const cls = `badge badge-${key}`;
  const icon = CATEGORY_ICONS[category] || '📋';
  return (
    <span className={cls} title={`Category: ${category}`}>
      {icon} {category}
    </span>
  );
}

export function UrgencyBadge({ urgency }) {
  return urgency
    ? <span className="badge badge-urgent">⚡ Urgent</span>
    : <span className="badge badge-not-urgent">— Normal</span>;
}
