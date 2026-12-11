import React, { useEffect, useRef } from 'react';

/**
 * Renders immutable source text with inline Confirmed (green) and Unclear (amber) highlights.
 * Clicking a finding highlights and scrolls to its exact span.
 */
export function HighlightedText({ text, findings, sourceOrigin = 'request', activeFindingId, onSelectFinding }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!activeFindingId || !containerRef.current) return;
    const el = containerRef.current.querySelector(`[data-finding-id="${activeFindingId}"]`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeFindingId]);

  if (!text) {
    return <p className="text-sm italic text-slate-400">No text recorded.</p>;
  }

  const relevantSpans = (findings || [])
    .filter(
      (f) =>
        f.accepted !== false &&
        f.sourceOrigin === sourceOrigin &&
        (f.label === 'confirmed' || f.label === 'unclear') &&
        typeof f.sourceStart === 'number' &&
        typeof f.sourceEnd === 'number' &&
        f.sourceEnd > f.sourceStart &&
        f.sourceEnd <= text.length
    )
    .sort((a, b) => a.sourceStart - b.sourceStart);

  // Build non-overlapping segments
  const segments = [];
  let cursor = 0;

  for (const finding of relevantSpans) {
    if (finding.sourceStart < cursor) continue;
    if (finding.sourceStart > cursor) {
      segments.push({ type: 'plain', text: text.slice(cursor, finding.sourceStart) });
    }
    segments.push({
      type: 'highlight',
      text: text.slice(finding.sourceStart, finding.sourceEnd),
      finding,
    });
    cursor = finding.sourceEnd;
  }

  if (cursor < text.length) {
    segments.push({ type: 'plain', text: text.slice(cursor) });
  }

  return (
    <div ref={containerRef} className="whitespace-pre-wrap text-sm leading-7 text-slate-800">
      {segments.map((seg, idx) => {
        if (seg.type === 'plain') {
          return <React.Fragment key={`p-${idx}`}>{seg.text}</React.Fragment>;
        }

        const f = seg.finding;
        const isActive = f.id === activeFindingId;
        const isConfirmed = f.label === 'confirmed';

        return (
          <mark
            key={f.id}
            data-finding-id={f.id}
            onClick={() => onSelectFinding?.(f.id)}
            title={`${f.label.toUpperCase()}: ${f.title}`}
            className={`cursor-pointer rounded px-1 py-0.5 transition-all ${
              isConfirmed
                ? 'bg-emerald-100 text-emerald-950 hover:bg-emerald-200'
                : 'bg-amber-100 text-amber-950 hover:bg-amber-200'
            } ${isActive ? 'highlight-active ring-2 ring-indigo-600 ring-offset-1' : ''}`}
          >
            {seg.text}
          </mark>
        );
      })}
    </div>
  );
}
