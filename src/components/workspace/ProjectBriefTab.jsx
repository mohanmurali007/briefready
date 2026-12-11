import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Edit3,
  Save,
  Download,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import {
  copyToClipboard,
  downloadTextFile,
  formatBriefAsText,
} from '../../utils/formatters.js';

const BRIEF_FIELDS = [
  {
    key: 'overview',
    label: 'Project Overview',
    hint: 'Summary of confirmed project type, client, and deliverable scope.',
    rows: 5,
  },
  {
    key: 'requirements',
    label: 'Requirements',
    hint: 'Confirmed pages, content ownership, and acceptance criteria.',
    rows: 5,
  },
  {
    key: 'features',
    label: 'Features',
    hint: 'Only explicitly confirmed features (unclear/tentative features stay excluded).',
    rows: 4,
  },
  {
    key: 'designPreferences',
    label: 'Design Preferences',
    hint: 'Concrete visual guidelines or reference links; otherwise "To be confirmed".',
    rows: 3,
  },
  {
    key: 'deadline',
    label: 'Deadline',
    hint: 'Confirmed launch date or duration; vague dates read "To be confirmed".',
    rows: 3,
  },
  {
    key: 'otherDetails',
    label: 'Other Project Details',
    hint: 'Budget, domain/hosting, and current operational workflows.',
    rows: 4,
  },
];

function renderWithTbcBadges(value) {
  const text = value || 'To be confirmed';
  return text.split('\n').map((line, i) => {
    const hasTbc = /to be confirmed/i.test(line);
    return (
      <div key={i} className="flex flex-wrap items-center gap-2 py-0.5">
        <span className={hasTbc && line.trim() === 'To be confirmed' ? 'font-medium text-amber-800' : 'text-slate-800'}>
          {line}
        </span>
        {hasTbc && (
          <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
            To be confirmed
          </span>
        )}
      </div>
    );
  });
}

export function ProjectBriefTab({
  project,
  onSaveBrief,
  onRegenerateBrief,
  onProceedToDeliverables,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(project.brief || {});
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(project.brief || {});
  }, [project.brief]);

  const handleSave = () => {
    onSaveBrief({
      ...draft,
      lastEditedAt: new Date().toISOString(),
    });
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopy = async () => {
    const text = formatBriefAsText({ ...project, brief: draft });
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const slug = (project.name || 'project-brief')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    downloadTextFile(`${slug}-brief.md`, formatBriefAsText({ ...project, brief: draft }));
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Confirmed-Only Project Brief
            </h2>
            <p className="text-xs text-slate-500">
              Built strictly from confirmed findings. Unconfirmed items read &ldquo;To be
              confirmed&rdquo;.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Brief
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setDraft(project.brief || {});
                  setIsEditing(false);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Save className="h-3.5 w-3.5" />
                Save Brief
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onRegenerateBrief}
            title="Rebuild brief from current confirmed findings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync from Findings
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Brief!' : 'Copy Brief'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          <Check className="h-4 w-4" />
          Brief edits saved to project!
        </div>
      )}

      {/* Brief Sections Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {BRIEF_FIELDS.map((field) => (
          <div
            key={field.key}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`brief-${field.key}`}
                className="text-sm font-bold text-slate-900"
              >
                {field.label}
              </label>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">{field.hint}</p>

            {isEditing ? (
              <textarea
                id={`brief-${field.key}`}
                rows={field.rows}
                value={draft[field.key] ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm leading-relaxed focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            ) : (
              <div className="mt-3 rounded-xl bg-slate-50/80 p-3.5 text-sm leading-relaxed">
                {renderWithTbcBadges(draft[field.key])}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onProceedToDeliverables}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          Next: Deliverables Checklist
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
