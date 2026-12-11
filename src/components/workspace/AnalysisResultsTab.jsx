import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Lock,
  Plus,
  Trash2,
  ArrowRight,
  Quote,
  Sparkles,
} from 'lucide-react';
import { HighlightedText } from '../HighlightedText.jsx';
import { FindingLabelBadge } from '../StatusBadge.jsx';

const CATEGORIES = [
  {
    key: 'confirmed',
    title: 'Confirmed — Clearly Mentioned by Client',
    subtitle: 'Explicit facts stated in the client’s own words.',
    icon: CheckCircle2,
    border: 'border-emerald-200',
    headerBg: 'bg-emerald-50/70',
    iconColor: 'text-emerald-600',
    cardBg: 'border-emerald-200/80 bg-emerald-50/40',
  },
  {
    key: 'unclear',
    title: 'Unclear — Needs Clarification',
    subtitle: 'Vague terms, relative dates, or tentative ideas.',
    icon: AlertTriangle,
    border: 'border-amber-200',
    headerBg: 'bg-amber-50/70',
    iconColor: 'text-amber-600',
    cardBg: 'border-amber-200/80 bg-amber-50/40',
  },
  {
    key: 'missing',
    title: 'Missing — Important Details Not Mentioned',
    subtitle: 'Decisions required to scope and deliver the project.',
    icon: HelpCircle,
    border: 'border-rose-200',
    headerBg: 'bg-rose-50/70',
    iconColor: 'text-rose-600',
    cardBg: 'border-rose-200/80 bg-rose-50/40',
  },
];

export function AnalysisResultsTab({
  project,
  onChangeFindingLabel,
  onRemoveFinding,
  onAddManualFinding,
  onProceedToBrief,
}) {
  const [activeFindingId, setActiveFindingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('confirmed');
  const [newTitle, setNewTitle] = useState('');
  const [newQuote, setNewQuote] = useState('');

  const findings = project.findings || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddManualFinding({
      label: newLabel,
      title: newTitle.trim(),
      sourceQuote: newQuote.trim() || null,
    });
    setNewTitle('');
    setNewQuote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span className="font-bold text-slate-900">Review Findings:</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {findings.filter((f) => f.label === 'confirmed').length} Confirmed
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            {findings.filter((f) => f.label === 'unclear').length} Unclear
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
            {findings.filter((f) => f.label === 'missing').length} Missing
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Finding
          </button>
          <button
            type="button"
            onClick={onProceedToBrief}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            Review Project Brief
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5"
        >
          <div className="text-sm font-bold text-slate-900">Add Manual Finding</div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="confirmed">Confirmed</option>
              <option value="unclear">Unclear</option>
              <option value="missing">Missing</option>
            </select>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Finding summary (e.g. Needs bilingual menu)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
              required
            />
          </div>
          {newLabel !== 'missing' && (
            <input
              type="text"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="Exact phrase from original request (optional)"
              className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Save Finding
            </button>
          </div>
        </form>
      )}

      {/* Side-by-side Split View */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Left: Original Request Unchanged */}
        <div className="md:col-span-5">
          <div className="space-y-4 md:sticky md:top-20">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <Lock className="h-3.5 w-3.5 text-indigo-600" />
                  Original Request (Unchanged)
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {project.originalRequest?.length || 0} chars
                </span>
              </div>

              <div className="mt-4">
                <HighlightedText
                  text={project.originalRequest}
                  findings={findings}
                  sourceOrigin="request"
                  activeFindingId={activeFindingId}
                  onSelectFinding={setActiveFindingId}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-200" />
                  Green = Confirmed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-200" />
                  Amber = Unclear
                </span>
                <span className="text-slate-400">Click any finding to highlight source</span>
              </div>
            </div>

            {project.combinedAnswers && (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5 shadow-xs">
                <div className="flex items-center gap-1.5 border-b border-indigo-100 pb-2.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Client Follow-up Answers (Re-analysis Input)
                </div>
                <div className="mt-3">
                  <HighlightedText
                    text={project.combinedAnswers}
                    findings={findings}
                    sourceOrigin="client_answers"
                    activeFindingId={activeFindingId}
                    onSelectFinding={setActiveFindingId}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Three Findings Categories */}
        <div className="space-y-5 md:col-span-7">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const items = findings.filter((f) => f.label === cat.key);

            return (
              <section
                key={cat.key}
                className={`overflow-hidden rounded-2xl border bg-white shadow-xs ${cat.border}`}
              >
                <div className={`flex items-center justify-between gap-3 px-5 py-3.5 ${cat.headerBg}`}>
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-5 w-5 shrink-0 ${cat.iconColor}`} />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">{cat.title}</h2>
                      <p className="text-xs text-slate-600">{cat.subtitle}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-slate-700 shadow-2xs">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="px-5 py-4 text-xs text-slate-500">
                    {cat.key === 'missing'
                      ? 'Great — no missing decisions remain in this category.'
                      : `No items marked as ${cat.key}.`}
                  </div>
                ) : (
                  <div className="space-y-3 p-4">
                    {items.map((finding) => {
                      const isActive = activeFindingId === finding.id;
                      return (
                        <div
                          key={finding.id}
                          onClick={() => finding.sourceQuote && setActiveFindingId(finding.id)}
                          className={`rounded-xl border p-3.5 transition-all ${cat.cardBg} ${
                            finding.sourceQuote ? 'cursor-pointer hover:shadow-xs' : ''
                          } ${isActive ? 'ring-2 ring-indigo-500' : ''}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <FindingLabelBadge label={finding.label} />
                              {finding.decisionState === 'current_practice' && (
                                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  Current Practice (Not a Feature)
                                </span>
                              )}
                              <h3 className="text-sm font-bold text-slate-900">{finding.title}</h3>
                            </div>

                            <div
                              className="flex items-center gap-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                aria-label={`Change label for ${finding.title}`}
                                value={finding.label}
                                onChange={(e) => onChangeFindingLabel(finding.id, e.target.value)}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                              >
                                <option value="confirmed">Confirmed</option>
                                <option value="unclear">Unclear</option>
                                <option value="missing">Missing</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => onRemoveFinding(finding.id)}
                                title="Dismiss finding"
                                aria-label={`Remove ${finding.title}`}
                                className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                            {finding.text}
                          </p>

                          {finding.sourceQuote ? (
                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-700 border border-slate-200/70">
                              <Quote className="h-3 w-3 text-indigo-500" />
                              Source{finding.sourceOrigin === 'client_answers' ? ' (Reply)' : ''}:{' '}
                              <span className="font-mono font-semibold text-slate-900">
                                &ldquo;{finding.sourceQuote}&rdquo;
                              </span>
                            </div>
                          ) : (
                            <div className="mt-2 text-[11px] italic text-slate-500">
                              Not mentioned in the request
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
