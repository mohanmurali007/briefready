import React from 'react';

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Needs Clarification': 'bg-amber-50 text-amber-800 border-amber-200',
  'In Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
};

const FINDING_STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unclear: 'bg-amber-50 text-amber-800 border-amber-200',
  missing: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function ProjectStatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Completed'
            ? 'bg-emerald-500'
            : status === 'Needs Clarification'
              ? 'bg-amber-500'
              : status === 'In Review'
                ? 'bg-indigo-500'
                : 'bg-slate-400'
        }`}
      />
      {status}
    </span>
  );
}

export function FindingLabelBadge({ label }) {
  const normalized = (label || '').toLowerCase();
  const style = FINDING_STYLES[normalized] || FINDING_STYLES.unclear;
  const text =
    normalized === 'confirmed'
      ? 'CONFIRMED'
      : normalized === 'missing'
        ? 'MISSING'
        : 'UNCLEAR';

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${style}`}
    >
      {text}
    </span>
  );
}

export function BrandLogo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-base font-extrabold text-white shadow-sm transition-transform group-hover:scale-105">
        B
      </span>
      <span className="text-lg font-extrabold tracking-tight text-slate-900">
        Brief<span className="text-indigo-600">Ready</span>
      </span>
    </button>
  );
}
