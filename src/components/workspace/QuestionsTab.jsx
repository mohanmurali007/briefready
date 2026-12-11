import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  MessageSquarePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { copyToClipboard, formatQuestionsAsText } from '../../utils/formatters.js';

const PRIORITY_BADGE = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Standard: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function QuestionsTab({
  project,
  onUpdateQuestions,
  onProceedToReanalysis,
}) {
  const questions = project.questions || [];
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [includeGreeting, setIncludeGreeting] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newPriority, setNewPriority] = useState('High');

  const selectedCount = questions.filter((q) => q.selected).length;
  const allSelected = questions.length > 0 && selectedCount === questions.length;

  const toggleSelect = (id) => {
    onUpdateQuestions(
      questions.map((q) => (q.id === id ? { ...q, selected: !q.selected } : q))
    );
  };

  const toggleAll = () => {
    const target = !allSelected;
    onUpdateQuestions(questions.map((q) => ({ ...q, selected: target })));
  };

  const moveQuestion = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    const next = [...questions];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onUpdateQuestions(next);
  };

  const removeQuestion = (id) => {
    onUpdateQuestions(questions.filter((q) => q.id !== id));
  };

  const startEdit = (q) => {
    setEditingId(q.id);
    setEditText(q.text);
    setEditPriority(q.priorityLevel || 'Medium');
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    onUpdateQuestions(
      questions.map((q) =>
        q.id === id
          ? { ...q, text: editText.trim(), priorityLevel: editPriority }
          : q
      )
    );
    setEditingId(null);
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    const newQ = {
      id: `custom-q-${Date.now()}`,
      priorityLevel: newPriority,
      text: newQuestionText.trim(),
      sourceLabel: 'manual',
      selected: true,
      answer: '',
    };
    onUpdateQuestions([...questions, newQ]);
    setNewQuestionText('');
    setShowAdd(false);
  };

  const handleCopySelected = async () => {
    if (selectedCount === 0) return;
    const formatted = formatQuestionsAsText(project, questions, includeGreeting);
    const ok = await copyToClipboard(formatted);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Client Clarification Questions
          </h2>
          <p className="text-xs text-slate-500">
            Edit, reorder, select, and copy questions to send via WhatsApp, email, or chat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Question
          </button>

          <button
            type="button"
            onClick={handleCopySelected}
            disabled={selectedCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied
              ? `Copied ${selectedCount} Question${selectedCount === 1 ? '' : 's'}!`
              : `Copy Selected (${selectedCount})`}
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddQuestion}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquarePlus className="h-4 w-4 text-indigo-600" />
            Add Custom Question
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Standard">Standard Priority</option>
            </select>
            <input
              type="text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="Write a clear, non-technical question for the client..."
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-3"
              required
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Add to List
            </button>
          </div>
        </form>
      )}

      {/* Selection Controls */}
      {questions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              {allSelected ? 'Deselect All' : 'Select All'} ({selectedCount} of {questions.length}{' '}
              selected)
            </label>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={includeGreeting}
              onChange={(e) => setIncludeGreeting(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Include friendly greeting when copying
          </label>
        </div>
      )}

      {/* Question Cards */}
      {questions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No open clarification questions remain!
          </p>
          <p className="mt-1 text-xs text-slate-500">
            All key decisions are settled, or you can add a custom question above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, index) => (
            <div
              key={q.id}
              className={`rounded-2xl border bg-white p-4 shadow-2xs transition-all ${
                q.selected ? 'border-indigo-200 bg-indigo-50/15' : 'border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={!!q.selected}
                  onChange={() => toggleSelect(q.id)}
                  aria-label={`Select question ${index + 1}`}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      Q{index + 1}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        PRIORITY_BADGE[q.priorityLevel] || PRIORITY_BADGE.Standard
                      }`}
                    >
                      {q.priorityLevel || 'Standard'} Priority
                    </span>
                    {q.sourceLabel && q.sourceLabel !== 'manual' && (
                      <span className="text-[11px] text-slate-400">
                        From {q.sourceLabel} finding
                      </span>
                    )}
                  </div>

                  {editingId === q.id ? (
                    <div className="mt-2.5 space-y-2.5">
                      <textarea
                        rows={2}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Standard">Standard</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(q.id)}
                            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            Save Question
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800">
                      {q.text}
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveQuestion(index, -1)}
                    disabled={index === 0}
                    title="Move up"
                    aria-label={`Move question ${index + 1} up`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveQuestion(index, 1)}
                    disabled={index === questions.length - 1}
                    title="Move down"
                    aria-label={`Move question ${index + 1} down`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(q)}
                    title="Edit question"
                    aria-label={`Edit question ${index + 1}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuestion(q.id)}
                    title="Remove question"
                    aria-label={`Remove question ${index + 1}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Copyable Message Preview + Next Step */}
      {selectedCount > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Ready-to-Send Client Message Preview
          </div>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
            {formatQuestionsAsText(project, questions, includeGreeting)}
          </pre>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onProceedToReanalysis}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          Got Client Answers? Submit for Re-analysis
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
