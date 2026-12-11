import React, { useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  Lock,
  Sparkles,
  MessageSquareQuote,
  AlertTriangle,
} from 'lucide-react';
import { REQUEST_CHAR_LIMIT, SAMPLE_REQUESTS } from '../data/sampleData.js';

export function EnterRequestPage({
  project,
  isAnalyzing,
  onBack,
  onAnalyze,
  isExistingAnalysis = false,
  onUpdateProjectMeta,
}) {
  const [text, setText] = useState(project?.originalRequest || '');
  const [error, setError] = useState('');

  const charCount = text.length;
  const nearLimit = charCount > REQUEST_CHAR_LIMIT * 0.85;
  const overLimit = charCount > REQUEST_CHAR_LIMIT;
  const pct = Math.min(100, Math.round((charCount / REQUEST_CHAR_LIMIT) * 100));

  const handleLoadSample = (sample) => {
    if (isExistingAnalysis) return;
    setText(sample.text);
    setError('');
    if (onUpdateProjectMeta && (!project.name || project.name === 'New Guided Project')) {
      onUpdateProjectMeta({
        name: sample.projectName,
        clientName: sample.clientName,
        category: sample.category,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please paste or type the client request message before analysing.');
      return;
    }
    if (text.length > REQUEST_CHAR_LIMIT) {
      setError(`Request exceeds the ${REQUEST_CHAR_LIMIT.toLocaleString()} character limit.`);
      return;
    }
    setError('');
    onAnalyze(text);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {isExistingAnalysis ? 'Back to Analysis' : 'Back to Project Details'}
        </button>

        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {project?.name} · Original Request
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <MessageSquareQuote className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Enter Client Request
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Paste the message exactly as you received it from WhatsApp, email, or chat.
              {isExistingAnalysis
                ? ' The original request is locked and preserved unchanged for audit traceability.'
                : ' BriefReady keeps the original text unchanged.'}
            </p>
          </div>
        </div>

        {/* Sample request pills */}
        {!isExistingAnalysis && (
          <div className="mt-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Try a sample request
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="client-request-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Client Message
              </label>
              <span
                className={`font-mono text-xs font-medium ${
                  overLimit
                    ? 'text-rose-600'
                    : nearLimit
                      ? 'text-amber-600'
                      : 'text-slate-500'
                }`}
              >
                {charCount.toLocaleString()} / {REQUEST_CHAR_LIMIT.toLocaleString()} chars
              </span>
            </div>

            <textarea
              id="client-request-input"
              rows={8}
              value={text}
              readOnly={isExistingAnalysis}
              maxLength={REQUEST_CHAR_LIMIT + 100}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              placeholder='Example: "Build a modern bakery website quickly with online ordering."'
              className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm leading-relaxed transition-colors focus:outline-none focus:ring-2 ${
                isExistingAnalysis
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-700'
                  : overLimit
                    ? 'border-rose-400 bg-white text-slate-900 focus:border-rose-500 focus:ring-rose-100'
                    : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />

            {/* Progress bar for character limit */}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full transition-all ${
                  overLimit ? 'bg-rose-500' : nearLimit ? 'bg-amber-500' : 'bg-indigo-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            {error && (
              <div
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600"
                role="alert"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {error}
              </div>
            )}
          </div>

          {/* Privacy Note */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs leading-relaxed text-slate-600">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <strong className="font-semibold text-slate-800">Privacy &amp; Traceability Note:</strong>{' '}
              Do not paste passwords, payment card details, or confidential customer PII. Your
              original client request is stored strictly unchanged and never overwritten by AI
              suggestions.
            </div>
          </div>

          {!isExistingAnalysis && (
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analysing Request...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analyse
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
