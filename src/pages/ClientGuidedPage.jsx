import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Sparkles } from 'lucide-react';
import { CLIENT_GUIDED_OPTIONS } from '../data/sampleData.js';
import { BrandLogo } from '../components/StatusBadge.jsx';
import { copyToClipboard } from '../utils/formatters.js';

export function ClientGuidedPage({ onBackToRoles, onHandOffToFreelancer }) {
  const [projectType, setProjectType] = useState('');
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [selectedPages, setSelectedPages] = useState([]);
  const [visualStyle, setVisualStyle] = useState('');
  const [contentOwner, setContentOwner] = useState('');
  const [timeline, setTimeline] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleMulti = (list, setList, value) => {
    if (value === "I'm not sure yet") {
      setList(list.includes(value) ? [] : [value]);
      return;
    }
    const filtered = list.filter((i) => i !== "I'm not sure yet");
    if (filtered.includes(value)) {
      setList(filtered.filter((i) => i !== value));
    } else {
      setList([...filtered, value]);
    }
  };

  const composedRequest = [
    projectType && projectType !== "I'm not sure yet"
      ? `I need ${/^[aeiou]/i.test(projectType) ? 'an' : 'a'} ${projectType.toLowerCase()}.`
      : 'I have a project idea and would like guidance on the right type of website or app.',
    selectedGoals.length && !selectedGoals.includes("I'm not sure yet")
      ? `Main goals: ${selectedGoals.join(', ')}.`
      : null,
    selectedPages.length && !selectedPages.includes("I'm not sure yet")
      ? `Pages expected: ${selectedPages.join(', ')}.`
      : null,
    visualStyle && visualStyle !== "I'm not sure yet"
      ? `Preferred look: ${visualStyle.toLowerCase()}.`
      : null,
    contentOwner && contentOwner !== "I'm not sure yet" ? `${contentOwner}.` : null,
    timeline && timeline !== "I'm not sure yet" ? `Target timeline: ${timeline}.` : null,
    extraNotes.trim() ? `Additional notes: ${extraNotes.trim()}` : null,
  ]
    .filter(Boolean)
    .join(' ');

  const handleCopy = async () => {
    const ok = await copyToClipboard(composedRequest);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandLogo onClick={onBackToRoles} />
          <button
            type="button"
            onClick={onBackToRoles}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Role Selection
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Client Guided Intake
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            Describe your idea in plain language
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pick what fits best. Selecting &ldquo;I&apos;m not sure yet&rdquo; automatically flags
            it for your freelancer to help decide.
          </p>

          <div className="mt-6 space-y-6">
            {/* Q1 */}
            <div>
              <label className="block text-sm font-bold text-slate-900">
                1. What would you like built?
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CLIENT_GUIDED_OPTIONS.projectTypes.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setProjectType(opt)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                      projectType === opt
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-600'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Q2 */}
            <div>
              <label className="block text-sm font-bold text-slate-900">
                2. What should visitors be able to do? (Select all that apply)
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CLIENT_GUIDED_OPTIONS.goals.map((opt) => {
                  const active = selectedGoals.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMulti(selectedGoals, setSelectedGoals, opt)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Q3 */}
            <div>
              <label className="block text-sm font-bold text-slate-900">
                3. Which pages do you think you need?
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CLIENT_GUIDED_OPTIONS.pages.map((opt) => {
                  const active = selectedPages.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMulti(selectedPages, setSelectedPages, opt)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Q4 & Q5 */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-slate-900">
                  4. Who has text &amp; photos?
                </label>
                <select
                  value={contentOwner}
                  onChange={(e) => setContentOwner(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Choose an option...</option>
                  {CLIENT_GUIDED_OPTIONS.contentOwners.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900">
                  5. When do you hope to launch?
                </label>
                <select
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Choose a timeline...</option>
                  {CLIENT_GUIDED_OPTIONS.timelines.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Q6 */}
            <div>
              <label className="block text-sm font-bold text-slate-900">
                6. Visual style preference
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CLIENT_GUIDED_OPTIONS.visualStyles.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setVisualStyle(opt)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                      visualStyle === opt
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Extra */}
            <div>
              <label className="block text-sm font-bold text-slate-900">
                7. Anything else? (Optional)
              </label>
              <textarea
                rows={3}
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="Example: We currently take orders on WhatsApp, or share links you like..."
                className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Preview */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Generated Request Message
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-800">{composedRequest}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy Request Message'}
                </button>

                <button
                  type="button"
                  onClick={() => onHandOffToFreelancer(composedRequest)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Analyse in Freelancer Flow
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
