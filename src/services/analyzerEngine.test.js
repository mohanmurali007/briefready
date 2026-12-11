import { describe, expect, it } from 'vitest';
import {
  analyzeClientRequest,
  reanalyzeProjectWithAnswers,
  validateFindingQuotes,
} from './analyzerEngine.js';

describe('analyzerEngine', () => {
  it('separates Confirmed, Unclear, and Missing for the bakery prompt example', () => {
    const raw = 'Build a modern bakery website quickly with online ordering.';
    const result = analyzeClientRequest(raw, { name: 'Bakery', category: 'Website' });

    expect(result.originalRequest).toBe(raw);

    const confirmed = result.findings.filter((f) => f.label === 'confirmed');
    const unclear = result.findings.filter((f) => f.label === 'unclear');
    const missing = result.findings.filter((f) => f.label === 'missing');

    expect(confirmed.some((f) => /website/i.test(f.title) && f.sourceQuote === 'bakery website')).toBe(
      true
    );
    expect(
      confirmed.some((f) => /online ordering/i.test(f.title) && f.sourceQuote === 'online ordering')
    ).toBe(true);

    expect(unclear.some((f) => f.sourceQuote === 'modern')).toBe(true);
    expect(unclear.some((f) => f.sourceQuote === 'quickly')).toBe(true);

    expect(missing.some((f) => f.type === 'pages')).toBe(true);
    expect(missing.some((f) => f.type === 'payment')).toBe(true);
    expect(missing.some((f) => f.type === 'content_owner')).toBe(true);

    expect(result.brief.designPreferences).toBe('To be confirmed');
    expect(result.brief.deadline).toBe('To be confirmed');
    expect(result.deliverables.confirmed.length).toBeGreaterThanOrEqual(2);
    expect(result.deliverables.toBeConfirmed.length).toBeGreaterThanOrEqual(2);
    expect(result.deliverables.missing.length).toBeGreaterThanOrEqual(3);
  });

  it('keeps current practice separate from requested software features', () => {
    const raw = 'Customers currently contact us on WhatsApp. Build a portfolio website.';
    const result = analyzeClientRequest(raw, { name: 'Studio' });

    const cp = result.findings.find((f) => f.type === 'current_practice');
    expect(cp).toBeDefined();
    expect(cp.decisionState).toBe('current_practice');
    expect(result.brief.features).toBe('To be confirmed');
  });

  it('marks tentative features like "maybe delivery tracking" as unclear', () => {
    const raw = 'We want an app for our shop where customers can order. Maybe also delivery tracking.';
    const result = analyzeClientRequest(raw, { name: 'Shop' });

    const tracking = result.findings.find((f) => /delivery tracking/i.test(f.title));
    expect(tracking).toBeDefined();
    expect(tracking.label).toBe('unclear');
    expect(tracking.decisionState).toBe('considering');
  });

  it('downgrades findings with hallucinated quotes that do not appear in source text', () => {
    const raw = 'Build a website.';
    const validated = validateFindingQuotes(
      [
        {
          id: 'bad-1',
          label: 'confirmed',
          type: 'feature',
          title: 'Stripe payment',
          text: 'Hallucinated payment',
          sourceQuote: 'stripe checkout',
          sourceOrigin: 'request',
        },
      ],
      raw
    );

    expect(validated[0].label).toBe('unclear');
    expect(validated[0].quoteVerified).toBe(false);
    expect(validated[0].sourceQuote).toBeNull();
  });

  it('re-analyzes client answers while preserving original request untouched and filling brief', () => {
    const raw = 'Build a modern bakery website quickly with online ordering.';
    const initial = analyzeClientRequest(raw, { name: 'Bakery', category: 'Website' });

    const reply =
      'Launch by 25 January 2027. Pages: Home, Menu, Order Online, Contact. Payment via UPI and card. I will provide all photos and menu text. Colors warm cream and dark brown like https://tartinebakery.com. Budget is ₹25,000 and we already have a GoDaddy domain.';

    const updated = reanalyzeProjectWithAnswers({
      originalRequest: raw,
      projectMeta: { name: 'Bakery', category: 'Website' },
      previousFindings: initial.findings,
      newAnswersText: reply,
      previousAnswersCombined: '',
    });

    expect(updated.originalRequest).toBe(raw);
    expect(updated.brief.deadline).toContain('25 January 2027');
    expect(updated.brief.designPreferences).toContain('tartinebakery.com');
    expect(updated.brief.requirements).toContain('Home');
    expect(updated.reanalysisDiff.resolvedMissingCount).toBeGreaterThanOrEqual(4);
  });
});
