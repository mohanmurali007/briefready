import React, { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  History,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { formatDateShort } from '../../utils/formatters.js';

const SAMPLE_CLIENT_REPLY =
  'We need it live by 25 January 2027. Pages should be Home, Menu, Order Online, and Contact. Payment should support UPI and card payments. I will provide all photos and menu text. Visual style should use warm cream and dark brown like https://tartinebakery.com. Budget is ₹25,000 and we already have a GoDaddy domain. Project is finished when live on our domain and tested on mobile.';

export function ReanalysisTab({
  project,
  isReanalyzing,
  onSubmitAnswers,
  onViewBrief,
  onViewAnalysis,
}) {
  const selectedQuestions = (project.questions || []).filter((q) => q.selected);
  const [pastedReply, setPastedReply] = useState('');
  const [inlineAnswers, setInlineAnswers] = useState({});
  const [error, setError] = useState('');

  const handleInlineChange = (qId, val) => {
    setInlineAnswers((prev) => ({ ...prev, [qId]: val }));
    if (error) setError('');
  };

  const handleLoadSample = () => {
    setPastedReply(SAMPLE_CLIENT_REPLY);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const inlineParts = selectedQuestions
      .map((q) => {
        const ans = (inlineAnswers[q.id] || '').trim();
        return ans ? `${q.text}\nAnswer: ${ans}` : '';
      })
      .filter(Boolean);

    const combinedInput = [pastedReply.trim(), ...inlineParts].filter(Boolean).join('\n\n');

    if (!combinedInput) {
      setError('Please enter or paste the client’s answers before submitting for re-analysis.');
      return;
    }

    setError('');
    onSubmitAnswers(combinedInput).then(() => {
      setPastedReply('');
      setInlineAnswers({});
    });
  };

  const diff = project.lastReanalysisDiff;

  return (
    <div className="space-y-6">
      {/* Re-analysis Diff Banner if already run */}
      {diff && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Re-analysis Complete — Findings, Brief &amp; Checklist Updated!
                </h3>
                <p className="mt-1 text-xs text-emerald-800">
                  {diff.confirmedDelta > 0
                    ? `+${diff.confirmedDelta} new item(s) confirmed`
                    : 'Findings refreshed'}
                  {diff.resolvedUnclearCount > 0 &&
                    ` · ${diff.resolvedUnclearCount} unclear item(s) resolved`}
                  {diff.resolvedMissingCount > 0 &&
                    ` · ${diff.resolvedMissingCount} missing item(s) filled`}
                  {` · ${diff.remainingOpenCount} open item(s) remaining`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onViewAnalysis}
                className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Inspect Findings
              </button>
              <button
                type="button"
                onClick={onViewBrief}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                View Updated Brief
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Submission Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Client Answers &amp; Re-analysis
              </h2>
              <p className="text-xs text-slate-500">
                Paste the client&apos;s reply or answer each question below. BriefReady preserves
                the original request unchanged and updates findings, brief, and deliverables.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Load Sample Client Reply
          </button>
        </div>

        {/* Option A: Paste full WhatsApp/email reply */}
        <div>
          <label
            htmlFor="client-reply-paste"
            className="block text-sm font-bold text-slate-900"
          >
            Paste Client Reply Message
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Useful when the client replies in one WhatsApp message or email thread.
          </p>
          <textarea
            id="client-reply-paste"
            rows={5}
            value={pastedReply}
            onChange={(e) => {
              setPastedReply(e.target.value);
              if (error) setError('');
            }}
            placeholder='Example: "We need it by 25 January 2027. Pages: Home, Menu, Order Online, Contact. Payment via UPI and card..."'
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm leading-relaxed focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Option B: Answer selected questions individually */}
        {selectedQuestions.length > 0 && (
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div className="text-sm font-bold text-slate-900">
              Or Enter Answers Question by Question ({selectedQuestions.length} selected)
            </div>
            <div className="space-y-3">
              {selectedQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <label
                    htmlFor={`q-answer-${q.id}`}
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Q{idx + 1}. {q.text}
                  </label>
                  <input
                    id={`q-answer-${q.id}`}
                    type="text"
                    value={inlineAnswers[q.id] || ''}
                    onChange={(e) => handleInlineChange(q.id, e.target.value)}
                    placeholder="Type client's answer..."
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-600" role="alert">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isReanalyzing}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isReanalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Re-analysing...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Answers
              </>
            )}
          </button>
        </div>
      </form>

      {/* Round History */}
      {(project.answerHistory || []).length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="h-4 w-4 text-indigo-600" />
            Clarification History ({project.answerHistory.length} Round
            {project.answerHistory.length === 1 ? '' : 's'})
          </div>
          <div className="mt-3 space-y-3">
            {project.answerHistory.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
              >
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Round {entry.round} Client Reply</span>
                  <span className="text-slate-400">{formatDateShort(entry.submittedAt)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-slate-600">{entry.answersText}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
