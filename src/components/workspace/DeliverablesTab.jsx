import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Copy,
  Check,
  Edit3,
  Plus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertOctagon,
} from 'lucide-react';
import { copyToClipboard, formatDeliverablesAsText } from '../../utils/formatters.js';

const BUCKETS = [
  {
    key: 'confirmed',
    title: 'Confirmed Deliverables',
    subtitle: 'Explicitly requested and ready to commit.',
    icon: CheckCircle2,
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    headerBg: 'bg-emerald-50/60',
  },
  {
    key: 'toBeConfirmed',
    title: 'Items to Be Confirmed',
    subtitle: 'Mentioned vaguely or tentatively; await client approval.',
    icon: Clock,
    badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
    headerBg: 'bg-amber-50/60',
  },
  {
    key: 'missing',
    title: 'Missing Deliverables',
    subtitle: 'Essential project deliverables/decisions not yet specified.',
    icon: AlertOctagon,
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    headerBg: 'bg-rose-50/60',
  },
];

export function DeliverablesTab({
  project,
  onUpdateDeliverables,
  onProceedToQuestions,
}) {
  const deliverables = project.deliverables || {
    confirmed: [],
    toBeConfirmed: [],
    missing: [],
  };

  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [copied, setCopied] = useState(false);
  const [addingBucket, setAddingBucket] = useState(null);
  const [newItemText, setNewItemText] = useState('');

  const handleToggle = (bucketKey, itemId) => {
    const updated = {
      ...deliverables,
      [bucketKey]: (deliverables[bucketKey] || []).map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    };
    onUpdateDeliverables(updated);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditValue(item.title);
  };

  const saveEdit = (bucketKey, itemId) => {
    if (!editValue.trim()) return;
    const updated = {
      ...deliverables,
      [bucketKey]: (deliverables[bucketKey] || []).map((item) =>
        item.id === itemId ? { ...item, title: editValue.trim() } : item
      ),
    };
    onUpdateDeliverables(updated);
    setEditingId(null);
    setEditValue('');
  };

  const handleDelete = (bucketKey, itemId) => {
    const updated = {
      ...deliverables,
      [bucketKey]: (deliverables[bucketKey] || []).filter((item) => item.id !== itemId),
    };
    onUpdateDeliverables(updated);
  };

  const handleAddItem = (e, bucketKey) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem = {
      id: `custom-${bucketKey}-${Date.now()}`,
      title: newItemText.trim(),
      completed: false,
      reason: bucketKey === 'confirmed' ? undefined : 'Added manually by freelancer',
    };
    const updated = {
      ...deliverables,
      [bucketKey]: [...(deliverables[bucketKey] || []), newItem],
    };
    onUpdateDeliverables(updated);
    setNewItemText('');
    setAddingBucket(null);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(formatDeliverablesAsText(project));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Deliverables Checklist</h2>
          <p className="text-xs text-slate-500">
            Track confirmed deliverables separately from items awaiting confirmation or missing
            decisions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Checklist Copied!' : 'Copy Checklist'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {BUCKETS.map((bucket) => {
          const Icon = bucket.icon;
          const items = deliverables[bucket.key] || [];

          return (
            <section
              key={bucket.key}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div
                className={`flex items-center justify-between gap-2 rounded-t-2xl border-b border-slate-100 px-4 py-3.5 ${bucket.headerBg}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-slate-700" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{bucket.title}</h3>
                    <p className="text-[11px] text-slate-600">{bucket.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-bold ${bucket.badgeStyle}`}
                >
                  {items.length}
                </span>
              </div>

              <div className="flex-1 space-y-2.5 p-4">
                {items.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">No items in this list.</p>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                    >
                      {editingId === item.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-white"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(bucket.key, item.id)}
                              className="rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggle(bucket.key, item.id)}
                            className="flex flex-1 items-start gap-2.5 text-left"
                          >
                            {item.completed ? (
                              <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                            ) : (
                              <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <div>
                              <span
                                className={`text-xs font-semibold leading-snug ${
                                  item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                                }`}
                              >
                                {item.title}
                              </span>
                              {item.sourceQuote && (
                                <div className="mt-1 font-mono text-[10px] text-slate-500">
                                  Source: &ldquo;{item.sourceQuote}&rdquo;
                                </div>
                              )}
                              {!item.sourceQuote && item.reason && (
                                <div className="mt-1 text-[11px] text-slate-500">{item.reason}</div>
                              )}
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(bucket.key, item.id)}
                              aria-label={`Remove ${item.title}`}
                              className="rounded p-1 text-slate-400 hover:bg-white hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-slate-100 p-3">
                {addingBucket === bucket.key ? (
                  <form onSubmit={(e) => handleAddItem(e, bucket.key)} className="space-y-2">
                    <input
                      type="text"
                      value={newItemText}
                      onChange={(e) => setNewItemText(e.target.value)}
                      placeholder="New deliverable item..."
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingBucket(null);
                          setNewItemText('');
                        }}
                        className="rounded px-2 py-1 text-[11px] text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingBucket(bucket.key);
                      setNewItemText('');
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onProceedToQuestions}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          Next: Clarification Questions
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
