/**
 * BriefReady Discovery & Traceability Engine
 *
 * Implements the Round 1 Plan hybrid architecture:
 * 1. Rule-based pre-scan (vague lexicon, relative vs explicit dates, current-practice guards)
 * 2. Structured entity extraction (deliverables, features, pages, content owner, budget, hosting)
 * 3. Strict exact-quote validation (every Confirmed/Unclear item must match exact substring)
 * 4. Missing-decision checklist comparison
 * 5. Confirmed-only Project Brief, 3-bucket Deliverables Checklist, and Prioritized Questions
 */

const VAGUE_STYLE_WORDS = [
  'modern',
  'nice',
  'clean',
  'simple',
  'minimal',
  'minimalist',
  'professional',
  'premium',
  'sleek',
  'attractive',
  'user-friendly',
  'friendly',
  'good',
  'best',
  'cool',
  'awesome',
  'beautiful',
  'fancy',
  'fresh',
  'unique',
];

const VAGUE_TIMELINE_PHRASES = [
  'asap',
  'quickly',
  'quick',
  'fast',
  'soon',
  'urgent',
  'urgently',
  'right away',
  'immediately',
  'next week',
  'this week',
  'next month',
  'this month',
  'shortly',
  'at the earliest',
  'exam season',
];

const CURRENT_PRACTICE_PATTERNS = [
  /(?:customers|clients|users|people)?\s*(?:currently|right now|at the moment|today|presently)\s+(?:contact|message|order|reach|book|pay|buy|talk to)\s+(?:us|me)?\s*(?:on|via|through|over|using)\s+[a-z0-9\s,&/-]{2,35}/gi,
  /(?:we|i)\s+(?:currently|right now|already|mostly|usually)\s+(?:use|manage|take orders|handle orders|track|communicate)\s+(?:on|via|through|with|in|using)\s+[a-z0-9\s,&/-]{2,35}/gi,
];

const DELIVERABLE_PATTERNS = [
  { regex: /\b(?:[a-z]+\s+)?e-?commerce\s+(?:website|site|store|platform)\b/gi, label: 'E-commerce website' },
  { regex: /\b(?:[a-z]+\s+)?portfolio\s+(?:website|site)\b/gi, label: 'Portfolio website' },
  { regex: /\blanding\s+page\b/gi, label: 'Landing page' },
  { regex: /\bweb\s+(?:application|app|portal)\b/gi, label: 'Web application' },
  { regex: /\bmobile\s+app(?:lication)?\b/gi, label: 'Mobile application' },
  { regex: /\bandroid\s+app\b/gi, label: 'Android app' },
  { regex: /\bios\s+app\b/gi, label: 'iOS app' },
  { regex: /\b(?:bakery|cafe|café|restaurant|clinic|dental|tuition|school|business|company|shop)\s+website\b/gi, label: 'Custom business website' },
  { regex: /\bwebsite\s+redesign\b/gi, label: 'Website redesign' },
  { regex: /\bwebsite\b|\bsite\b/gi, label: 'Website' },
  { regex: /\bonline\s+store\b/gi, label: 'Online store' },
  { regex: /\bdashboard\b/gi, label: 'Dashboard' },
  { regex: /\bapp\b/gi, label: 'Application (platform unspecified)' },
];

const FEATURE_LEXICON = [
  { pattern: /\bonline\s+ordering\b|\border\s+online\b|\bcan\s+order\b|\bcustomers?\s+order\b/gi, label: 'Online ordering' },
  { pattern: /\bdelivery\s+tracking\b/gi, label: 'Delivery tracking' },
  { pattern: /\btable\s+reservation\b|\bbook\s+a\s+table\b/gi, label: 'Table reservations' },
  { pattern: /\bappointments?\b|\bappointment\s+booking\b|\bbooking\s+system\b|\bbooking\b/gi, label: 'Booking / appointments' },
  { pattern: /\bmenu\b|\bdigital\s+menu\b/gi, label: 'Menu display' },
  { pattern: /\bshopping\s+cart\b|\bcart\b/gi, label: 'Shopping cart' },
  { pattern: /\bcheckout\b/gi, label: 'Checkout flow' },
  { pattern: /\b(?:upi|stripe|razorpay|paypal|card\s+payments?|online\s+payments?|cash\s+on\s+delivery|cod|payment\s+gateway|payments?)\b/gi, label: 'Payment handling' },
  { pattern: /\bcontact\s+form\b|\benquiry\s+form\b|\binquiry\s+form\b/gi, label: 'Contact / enquiry form' },
  { pattern: /\buser\s+accounts?\b|\blogin\b|\bsign\s*up\b|\bauthentication\b/gi, label: 'User login & accounts' },
  { pattern: /\badmin\s+panel\b|\badmin\s+dashboard\b/gi, label: 'Admin management panel' },
  { pattern: /\bcatalog(?:ue)?\b|\bproduct\s+listings?\b/gi, label: 'Product catalogue' },
  { pattern: /\bsearch(?:\s+and\s+filters?)?\b/gi, label: 'Search & filtering' },
  { pattern: /\bphoto\s+gallery\b|\bgallery\b/gi, label: 'Photo gallery' },
  { pattern: /\btestimonials?\b|\breviews?\b/gi, label: 'Customer reviews / testimonials' },
  { pattern: /\bblog\b/gi, label: 'Blog / articles' },
  { pattern: /\bwhatsapp\s+integration\b|\bwhatsapp\s+notifications?\b|\bwhatsapp\s+ordering\b/gi, label: 'WhatsApp integration' },
  { pattern: /\bnotifications?\b|\bemail\s+alerts?\b|\bsms\s+alerts?\b/gi, label: 'Notifications' },
  { pattern: /\bfees?\b|\bbatch\s+timings?\b|\bclass\s+schedule\b/gi, label: 'Batch timings / fee details' },
];

const PAGE_NAMES = [
  'Home',
  'About Us',
  'About',
  'Services',
  'Menu',
  'Products',
  'Shop',
  'Order Online',
  'Pricing',
  'Portfolio',
  'Gallery',
  'Testimonials',
  'Reviews',
  'Blog',
  'FAQ',
  'Contact Us',
  'Contact',
  'Checkout',
  'Cart',
];

const EXPLICIT_DATE_PATTERNS = [
  /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s*,?\s*\d{4})?\b/gi,
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:\s*,?\s*\d{4})?\b/gi,
  /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
  /\b(?:within|in|by)\s+\d+\s+(?:days?|weeks?|months?)\b/gi,
];

const CONTENT_OWNER_PATTERNS = [
  {
    regex: /\b(?:i|we|client)\s+(?:will|can|already)?\s*(?:provide|supply|send|share|have)\s+(?:all\s+)?(?:the\s+)?(?:text|copy|photos?|images?|pictures?|logo|content|menu)(?:\s*(?:,|and|&)\s*(?:text|copy|photos?|images?|pictures?|logo|content|menu))*\b/gi,
    owner: 'Client will provide content & assets',
  },
  {
    regex: /\b(?:you|freelancer|developer|designer)\s+(?:will|should|need\s+to)?\s*(?:write|create|provide|source)\s+(?:the\s+)?(?:text|copy|content|photos?|images?|logo)\b/gi,
    owner: 'Freelancer to write/source content',
  },
  {
    regex: /\bwe\s+have\s+(?:a\s+)?logo(?:\s+and\s+(?:photos?|text|content))?\b/gi,
    owner: 'Client already has logo/media ready',
  },
];

const EXPLICIT_BUDGET_PATTERNS = [
  /(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp)\s*\d[\d,]*(?:\s*[kK])?(?:\s*-\s*(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp)?\s*\d[\d,]*(?:\s*[kK])?)?/gi,
  /\bbudget\s*(?:is|around|of|up\s+to|:)?\s*(?:₹|rs\.?|inr|\$|usd|€|£|gbp)?\s*\d[\d,]*(?:\s*[kK])?(?:\s*(?:inr|usd|rupees?|dollars?))?/gi,
];

const VAGUE_BUDGET_PATTERNS = [
  /\bbudget\s+(?:is\s+)?(?:flexible|open|negotiable|low|tight|small|affordable|minimal)\b/gi,
  /\bno\s+fixed\s+budget\b/gi,
];

const HOSTING_PATTERNS = [
  /\b(?:already\s+(?:have|bought|own)\s+(?:a\s+)?domain|domain\s+(?:on|with)\s+[a-z0-9.-]+|hosting\s+(?:on|with)\s+[a-z0-9.-]+|deploy(?:ed)?\s+(?:on|to)\s+(?:vercel|netlify|hostinger|godaddy|aws|cloudflare)|need\s+domain\s+and\s+hosting|need\s+hosting\s+setup)\b/gi,
];

const DONE_CRITERIA_PATTERNS = [
  /\b(?:definition\s+of\s+done|finished\s+when|ready\s+when|live\s+on\s+our\s+domain|tested\s+on\s+mobile|approved\s+and\s+deployed)\b[^.!?]*/gi,
];

const DESIGN_REF_PATTERNS = [
  /https?:\/\/[^\s,)]+/gi,
  /\b(?:warm|dark|light|pastel|earthy|bright|luxury|vintage|playful)\s+(?:colors?|palette|tones?|cream|brown|blue|green|navy|black|white)(?:\s+and\s+[a-z\s]+)?\b/gi,
  /\b(?:brand\s+guidelines|brand\s+kit|figma\s+file|color\s+palette\s+is\s+[a-z0-9#\s,]+)\b/gi,
];

function normalizeId(prefix, index) {
  return `${prefix}-${index}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Finds exact substring match and character indices inside source text.
 */
export function findExactQuote(sourceText, quote) {
  if (!sourceText || !quote || typeof quote !== 'string') return null;
  const trimmed = quote.trim();
  if (!trimmed) return null;

  let start = sourceText.indexOf(trimmed);
  if (start === -1) {
    start = sourceText.toLowerCase().indexOf(trimmed.toLowerCase());
  }
  if (start === -1) return null;

  return {
    exactQuote: sourceText.slice(start, start + trimmed.length),
    start,
    end: start + trimmed.length,
  };
}

/**
 * Validates findings from any source (local engine or remote LLM API) against
 * the traceability invariant: every confirmed/unclear finding must quote
 * exact text that exists word-for-word in either originalRequest or answersText.
 */
export function validateFindingQuotes(findings, originalRequest, answersText = '') {
  return findings
    .map((finding) => {
      if (finding.label === 'missing') {
        return {
          ...finding,
          sourceQuote: null,
          sourceStart: null,
          sourceEnd: null,
          quoteVerified: true,
        };
      }

      const originText = finding.sourceOrigin === 'client_answers' ? answersText : originalRequest;
      let match = findExactQuote(originText, finding.sourceQuote);

      if (!match && answersText) {
        const altOrigin = finding.sourceOrigin === 'client_answers' ? originalRequest : answersText;
        const altMatch = findExactQuote(altOrigin, finding.sourceQuote);
        if (altMatch) {
          return {
            ...finding,
            sourceOrigin: finding.sourceOrigin === 'client_answers' ? 'request' : 'client_answers',
            sourceQuote: altMatch.exactQuote,
            sourceStart: altMatch.start,
            sourceEnd: altMatch.end,
            quoteVerified: true,
          };
        }
      }

      if (!match) {
        return {
          ...finding,
          label: 'unclear',
          sourceQuote: null,
          sourceStart: null,
          sourceEnd: null,
          quoteVerified: false,
          why: `${finding.why || finding.text} (Downgraded: exact source quote could not be verified.)`,
        };
      }

      return {
        ...finding,
        sourceQuote: match.exactQuote,
        sourceStart: match.start,
        sourceEnd: match.end,
        quoteVerified: true,
      };
    });
}

function getSentenceContaining(text, index) {
  const before = text.slice(0, index);
  const after = text.slice(index);
  const startPunct = Math.max(before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf('\n'));
  const endCandidates = [after.indexOf('.'), after.indexOf('!'), after.indexOf('?'), after.indexOf('\n')].filter((n) => n !== -1);
  const endOffset = endCandidates.length ? Math.min(...endCandidates) : after.length;
  return text.slice(startPunct + 1, index + endOffset);
}

function isTentativeContext(sentence) {
  return /\b(?:maybe|possibly|might|perhaps|if possible|not sure|optional|considering|probably|eventually|later)\b/i.test(sentence);
}

function overlapsRange(ranges, start, end) {
  return ranges.some((r) => start < r.end && end > r.start);
}

/**
 * Rule-based pre-scan for vague terms, relative date flags, and current practices.
 */
export function runRuleBasedPreScan(text) {
  if (!text || !text.trim()) {
    return { vagueTerms: [], relativeDates: [], currentPractices: [] };
  }

  const vagueTerms = [];
  const relativeDates = [];
  const currentPractices = [];

  for (const term of VAGUE_STYLE_WORDS) {
    const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      vagueTerms.push({
        term: match[0],
        start: match.index,
        end: match.index + match[0].length,
        category: 'subjective_style',
      });
    }
  }

  const friendRefRegex = /\blike\s+my\s+friend['’]?s(?:\s+one)?\b/gi;
  let friendMatch;
  while ((friendMatch = friendRefRegex.exec(text)) !== null) {
    vagueTerms.push({
      term: friendMatch[0],
      start: friendMatch.index,
      end: friendMatch.index + friendMatch[0].length,
      category: 'subjective_reference',
    });
  }

  for (const phrase of VAGUE_TIMELINE_PHRASES) {
    const regex = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      relativeDates.push({
        term: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }

  for (const cpRegex of CURRENT_PRACTICE_PATTERNS) {
    const regex = new RegExp(cpRegex.source, cpRegex.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      currentPractices.push({
        quote: match[0].trim(),
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }

  return { vagueTerms, relativeDates, currentPractices };
}

function extractFindingsFromText(text, sourceOrigin = 'request') {
  if (!text || !text.trim()) return [];

  const findings = [];
  const usedSpans = [];
  const preScan = runRuleBasedPreScan(text);

  // 1. Current practice statements (never treated as requested software integrations)
  for (const cp of preScan.currentPractices) {
    const matchInfo = findExactQuote(text, cp.quote);
    if (matchInfo) {
      usedSpans.push({ start: matchInfo.start, end: matchInfo.end });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'current_practice',
        title: 'Current client workflow noted (not assumed as an integration)',
        text: `Client noted a current practice: "${matchInfo.exactQuote}". Keep as operational context unless client requests integration.`,
        sourceQuote: matchInfo.exactQuote,
        sourceOrigin,
        sourceStart: matchInfo.start,
        sourceEnd: matchInfo.end,
        decisionState: 'current_practice',
        origin: 'rule',
        accepted: true,
        why: 'Separating current practices from software requirements prevents unrequested scope assumptions.',
      });
    }
  }

  // 2. Deliverables
  let foundDeliverable = false;
  for (const item of DELIVERABLE_PATTERNS) {
    const regex = new RegExp(item.regex.source, item.regex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      const quote = match[0].trim();
      const start = match.index;
      const end = start + quote.length;
      usedSpans.push({ start, end });

      const isGenericApp = item.label.includes('platform unspecified');
      findings.push({
        id: normalizeId('f', findings.length),
        label: isGenericApp ? 'unclear' : 'confirmed',
        type: 'deliverable',
        title: isGenericApp ? 'App platform not specified (Android, iOS, or Web)' : `Deliverable: ${item.label}`,
        text: isGenericApp
          ? 'Client requested an "app", but did not specify Android, iOS, or a web application.'
          : `${item.label} explicitly requested.`,
        sourceQuote: quote,
        sourceOrigin,
        sourceStart: start,
        sourceEnd: end,
        decisionState: isGenericApp ? 'undecided' : 'requested',
        origin: 'analyzer',
        accepted: true,
        why: isGenericApp
          ? '"app" could mean mobile (Android/iOS) or a web application.'
          : 'Explicitly stated deliverable in the message.',
        suggestedQuestion: isGenericApp
          ? 'Which platform(s) do you need: Android, iOS, a mobile-friendly website, or both?'
          : undefined,
      });
      foundDeliverable = true;
      break;
    }
  }

  // 3. Features (checking tentative language like "maybe")
  const seenFeatures = new Set();
  for (const feat of FEATURE_LEXICON) {
    const regex = new RegExp(feat.pattern.source, feat.pattern.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(usedSpans, start, end)) continue;
      if (seenFeatures.has(feat.label)) continue;

      const sentence = getSentenceContaining(text, start);
      const tentative = isTentativeContext(sentence);

      usedSpans.push({ start, end });
      seenFeatures.add(feat.label);

      findings.push({
        id: normalizeId('f', findings.length),
        label: tentative ? 'unclear' : 'confirmed',
        type: 'feature',
        title: tentative ? `Tentative feature: ${feat.label}` : `Feature: ${feat.label}`,
        text: tentative
          ? `${feat.label} was mentioned tentatively and needs confirmation before scoping.`
          : `${feat.label} explicitly requested.`,
        sourceQuote: match[0],
        sourceOrigin,
        sourceStart: start,
        sourceEnd: end,
        decisionState: tentative ? 'considering' : 'requested',
        origin: 'analyzer',
        accepted: true,
        why: tentative
          ? 'Client used tentative wording (e.g. "maybe"), so this is not yet confirmed scope.'
          : 'Explicitly requested functionality.',
        suggestedQuestion: tentative
          ? `Do you want "${feat.label.toLowerCase()}" included in the initial launch, or saved for a later phase?`
          : undefined,
      });
    }
  }

  // 4. Pages explicitly listed
  const foundPages = [];
  for (const page of PAGE_NAMES) {
    const regex = new RegExp(`\\b${page.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      foundPages.push({ name: match[0], start: match.index, end: match.index + match[0].length });
    }
  }
  if (foundPages.length > 0) {
    foundPages.sort((a, b) => a.start - b.start);
    const first = foundPages[0];
    const last = foundPages[foundPages.length - 1];
    // Try capturing the contiguous page list quote if close together
    const spanText = text.slice(first.start, last.end);
    const quoteToUse = foundPages.length > 1 && spanText.length <= 75 ? spanText : first.name;
    const matchInfo = findExactQuote(text, quoteToUse);
    if (matchInfo) {
      usedSpans.push({ start: matchInfo.start, end: matchInfo.end });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'pages',
        title: `Pages specified: ${foundPages.map((p) => p.name).join(', ')}`,
        text: `Client listed pages/sections: ${foundPages.map((p) => p.name).join(', ')}.`,
        sourceQuote: matchInfo.exactQuote,
        sourceOrigin,
        sourceStart: matchInfo.start,
        sourceEnd: matchInfo.end,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Explicit page names provided by the client.',
      });
    }
  }

  // 5. Design references (Confirmed) vs Vague style words (Unclear)
  let hasExplicitDesign = false;
  for (const dRegex of DESIGN_REF_PATTERNS) {
    const regex = new RegExp(dRegex.source, dRegex.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (overlapsRange(usedSpans, match.index, match.index + match[0].length)) continue;
      hasExplicitDesign = true;
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'design',
        title: 'Concrete visual style / reference provided',
        text: `Visual direction specified: "${match[0].trim()}".`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Concrete color/style reference provided.',
      });
    }
  }

  if (!hasExplicitDesign) {
    for (const vague of preScan.vagueTerms) {
      if (overlapsRange(usedSpans, vague.start, vague.end)) continue;
      usedSpans.push({ start: vague.start, end: vague.end });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'unclear',
        type: 'design',
        title: `Vague style term: "${vague.term}"`,
        text: `"${vague.term}" has no objective visual definition or example reference.`,
        sourceQuote: vague.term,
        sourceOrigin,
        sourceStart: vague.start,
        sourceEnd: vague.end,
        decisionState: 'undecided',
        origin: 'rule',
        accepted: true,
        why: 'Subjective aesthetic descriptor; different people picture very different layouts.',
        suggestedQuestion: `Can you share 2 or 3 websites or styles you like so we know what "${vague.term}" looks like to you?`,
      });
    }
  }

  // 6. Explicit dates (Confirmed) vs Relative/vague dates (Unclear)
  let hasExplicitDate = false;
  for (const dateRegex of EXPLICIT_DATE_PATTERNS) {
    const regex = new RegExp(dateRegex.source, dateRegex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      hasExplicitDate = true;
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'deadline',
        title: `Target timeline: ${match[0].trim()}`,
        text: `Explicit timeline/date stated: "${match[0].trim()}".`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'rule',
        accepted: true,
        why: 'Specific calendar date or bounded duration stated.',
      });
      break;
    }
  }

  if (!hasExplicitDate) {
    for (const rel of preScan.relativeDates) {
      if (overlapsRange(usedSpans, rel.start, rel.end)) continue;
      usedSpans.push({ start: rel.start, end: rel.end });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'unclear',
        type: 'deadline',
        title: `Unclear timeline: "${rel.term}"`,
        text: `"${rel.term}" does not specify a firm launch date or exact number of days/weeks.`,
        sourceQuote: rel.term,
        sourceOrigin,
        sourceStart: rel.start,
        sourceEnd: rel.end,
        decisionState: 'undecided',
        origin: 'rule',
        accepted: true,
        why: 'Relative or urgency phrase with no concrete deadline.',
        suggestedQuestion: 'By what exact date do you need the project live, and is there a specific launch event driving it?',
      });
    }
  }

  // 7. Content Owner
  for (const co of CONTENT_OWNER_PATTERNS) {
    const regex = new RegExp(co.regex.source, co.regex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'content_owner',
        title: co.owner,
        text: `${co.owner} ("${match[0].trim()}").`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Content and media responsibility explicitly assigned.',
      });
      break;
    }
  }

  // 8. Budget (Explicit vs Flexible)
  let foundExplicitBudget = false;
  for (const bRegex of EXPLICIT_BUDGET_PATTERNS) {
    const regex = new RegExp(bRegex.source, bRegex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      foundExplicitBudget = true;
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'budget',
        title: `Budget stated: ${match[0].trim()}`,
        text: `Client specified budget: "${match[0].trim()}".`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Numeric budget figure stated.',
      });
      break;
    }
  }

  if (!foundExplicitBudget) {
    for (const vbRegex of VAGUE_BUDGET_PATTERNS) {
      const regex = new RegExp(vbRegex.source, vbRegex.flags);
      const match = regex.exec(text);
      if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
        usedSpans.push({ start: match.index, end: match.index + match[0].length });
        findings.push({
          id: normalizeId('f', findings.length),
          label: 'unclear',
          type: 'budget',
          title: 'Budget range is undefined',
          text: `"${match[0].trim()}" gives no target price range to align scope.`,
          sourceQuote: match[0].trim(),
          sourceOrigin,
          sourceStart: match.index,
          sourceEnd: match.index + match[0].trim().length,
          decisionState: 'undecided',
          origin: 'rule',
          accepted: true,
          why: 'Subjective budget phrase without a range.',
          suggestedQuestion: 'Do you have a comfortable budget range in mind so we can tailor the scope accordingly?',
        });
        break;
      }
    }
  }

  // 9. Hosting & Domain
  for (const hRegex of HOSTING_PATTERNS) {
    const regex = new RegExp(hRegex.source, hRegex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'hosting',
        title: 'Domain / hosting details mentioned',
        text: `Domain/hosting detail: "${match[0].trim()}".`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Domain or hosting setup explicitly mentioned.',
      });
      break;
    }
  }

  // 10. Definition of done
  for (const dRegex of DONE_CRITERIA_PATTERNS) {
    const regex = new RegExp(dRegex.source, dRegex.flags);
    const match = regex.exec(text);
    if (match && !overlapsRange(usedSpans, match.index, match.index + match[0].length)) {
      usedSpans.push({ start: match.index, end: match.index + match[0].length });
      findings.push({
        id: normalizeId('f', findings.length),
        label: 'confirmed',
        type: 'definition_of_done',
        title: 'Acceptance / completion criteria stated',
        text: `Completion criteria: "${match[0].trim()}".`,
        sourceQuote: match[0].trim(),
        sourceOrigin,
        sourceStart: match.index,
        sourceEnd: match.index + match[0].trim().length,
        decisionState: 'requested',
        origin: 'analyzer',
        accepted: true,
        why: 'Explicit launch or completion criterion stated.',
      });
      break;
    }
  }

  // Avoid unused lint warning if not referenced directly
  void foundDeliverable;
  return findings;
}

/**
 * Generates Missing findings based on the standard project-decisions checklist.
 */
function buildMissingFindings(activeFindings) {
  const hasType = (type, allowedLabels = ['confirmed', 'unclear']) =>
    activeFindings.some((f) => f.type === type && allowedLabels.includes(f.label));

  const hasConfirmedFeature = activeFindings.some(
    (f) => f.type === 'feature' && (f.label === 'confirmed' || f.label === 'unclear')
  );
  const hasOrderingFeature = activeFindings.some(
    (f) =>
      f.type === 'feature' &&
      /order|store|cart|checkout/i.test(f.title) &&
      f.label !== 'missing'
  );
  const hasPaymentFeature = activeFindings.some(
    (f) => f.type === 'feature' && /payment/i.test(f.title) && f.label === 'confirmed'
  );

  const missing = [];

  if (!hasType('deliverable')) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'deliverable',
      title: 'Primary deliverable & platform not specified',
      text: 'The request does not clearly state what type of website or app is being built.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Essential decision: deliverable type & target platform.',
      suggestedQuestion: 'What are we building (e.g. informational website, online store, or mobile app)?',
    });
  }

  if (!hasType('pages', ['confirmed'])) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'pages',
      title: 'Pages & navigation structure',
      text: 'No specific pages or sections (such as Home, About, Services, Menu, Contact) were listed.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Page count and hierarchy determine design and development effort.',
      suggestedQuestion: 'Which pages or sections do you expect (for example Home, About, Menu/Services, Contact)?',
    });
  }

  if (!hasConfirmedFeature) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'feature',
      title: 'Core features & visitor actions',
      text: 'It is not clear what visitors should be able to do (read info, contact you, book, order, or pay).',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Functional requirements are missing from the request.',
      suggestedQuestion: 'What should visitors be able to do on the site (view info, submit enquiries, book appointments, or buy online)?',
    });
  }

  if (hasOrderingFeature && !hasPaymentFeature) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'payment',
      title: 'Payment, pricing & fulfillment method',
      text: 'Online ordering was mentioned, but payment methods (UPI, cards, cash on delivery) and pickup/delivery rules are missing.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Ordering workflows cannot be scoped without payment and delivery/pickup rules.',
      suggestedQuestion: 'For online ordering, how should customers pay (UPI, cards, cash on delivery) and receive orders (pickup or local delivery)?',
    });
  }

  if (!hasType('content_owner', ['confirmed'])) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'content_owner',
      title: 'Content owner (text, photos & logo)',
      text: 'It is not stated who will provide the copy, images, product/menu items, and logo.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Missing client content is one of the most common launch blockers.',
      suggestedQuestion: 'Who will provide the text, photos, pricing/menu details, and logo?',
    });
  }

  if (!hasType('design')) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'design',
      title: 'Visual style & brand references',
      text: 'No visual style, brand colors, or reference websites were shared.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Reference links or brand guidelines align expectations early.',
      suggestedQuestion: 'Do you have brand colors/guidelines or 2–3 reference websites whose look you like?',
    });
  }

  if (!hasType('deadline')) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'deadline',
      title: 'Target deadline / launch date',
      text: 'No target completion date or launch window was mentioned.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Schedule constraints directly affect phasing and availability.',
      suggestedQuestion: 'By what date would you like the project live, and is there a fixed event driving that date?',
    });
  }

  if (!hasType('budget')) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'budget',
      title: 'Budget range',
      text: 'No budget range or spending expectation was mentioned.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Helps recommend the right scope and phasing.',
      suggestedQuestion: 'What budget range are you targeting for this project?',
    });
  }

  if (!hasType('hosting', ['confirmed'])) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'hosting',
      title: 'Domain & hosting ownership',
      text: 'Not specified whether you already own a domain/hosting or need setup assistance.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Clarifies launch responsibilities and ongoing account ownership.',
      suggestedQuestion: 'Do you already own a domain name and hosting, or would you like help setting those up?',
    });
  }

  if (!hasType('definition_of_done', ['confirmed'])) {
    missing.push({
      id: normalizeId('m', missing.length),
      label: 'missing',
      type: 'definition_of_done',
      title: 'Definition of done / acceptance criteria',
      text: 'No agreement yet on what counts as finished and ready for handoff.',
      sourceQuote: null,
      sourceOrigin: 'request',
      sourceStart: null,
      sourceEnd: null,
      decisionState: 'undecided',
      origin: 'rule',
      accepted: true,
      why: 'Prevents endless revisions by defining completion clearly.',
      suggestedQuestion: 'How will we both know the project is complete and ready to launch?',
    });
  }

  return missing;
}

/**
 * Generates an organized Project Brief from CONFIRMED findings ONLY.
 * All unconfirmed sections display "To be confirmed".
 */
export function generateBriefFromFindings(findings, projectMeta = {}) {
  const confirmed = findings.filter((f) => f.label === 'confirmed' && f.accepted !== false);

  const deliverables = confirmed.filter((f) => f.type === 'deliverable');
  const pages = confirmed.filter((f) => f.type === 'pages');
  const features = confirmed.filter((f) => f.type === 'feature');
  const design = confirmed.filter((f) => f.type === 'design');
  const deadlines = confirmed.filter((f) => f.type === 'deadline');
  const contentOwners = confirmed.filter((f) => f.type === 'content_owner');
  const budgets = confirmed.filter((f) => f.type === 'budget');
  const hosting = confirmed.filter((f) => f.type === 'hosting');
  const doneCriteria = confirmed.filter((f) => f.type === 'definition_of_done');
  const currentPractices = confirmed.filter((f) => f.type === 'current_practice');

  const overviewParts = [];
  if (projectMeta.name) overviewParts.push(`Project: ${projectMeta.name}`);
  if (projectMeta.category) overviewParts.push(`Category: ${projectMeta.category}`);
  if (projectMeta.clientName) overviewParts.push(`Client: ${projectMeta.clientName}`);
  if (deliverables.length > 0) {
    overviewParts.push(
      `Confirmed Deliverable: ${deliverables.map((d) => `${d.title.replace('Deliverable: ', '')} [Source: "${d.sourceQuote}"]`).join('; ')}`
    );
  } else {
    overviewParts.push('Deliverable Type: To be confirmed');
  }

  const requirementLines = [];
  if (pages.length > 0) {
    pages.forEach((p) => requirementLines.push(`Pages: ${p.title.replace('Pages specified: ', '')} [Source: "${p.sourceQuote}"]`));
  } else {
    requirementLines.push('Pages & Navigation: To be confirmed');
  }
  if (contentOwners.length > 0) {
    contentOwners.forEach((c) => requirementLines.push(`Content Responsibility: ${c.title} [Source: "${c.sourceQuote}"]`));
  } else {
    requirementLines.push('Content Owner (Text, Photos, Logo): To be confirmed');
  }
  if (doneCriteria.length > 0) {
    doneCriteria.forEach((d) => requirementLines.push(`Definition of Done: ${d.sourceQuote}`));
  } else {
    requirementLines.push('Definition of Done: To be confirmed');
  }

  const featureText =
    features.length > 0
      ? features.map((f) => `• ${f.title.replace('Feature: ', '')} [Source: "${f.sourceQuote}"]`).join('\n')
      : 'To be confirmed';

  const designText =
    design.length > 0
      ? design.map((d) => `• ${d.sourceQuote}`).join('\n')
      : 'To be confirmed';

  const deadlineText =
    deadlines.length > 0
      ? deadlines.map((d) => `${d.sourceQuote} (Confirmed)`).join('; ')
      : 'To be confirmed';

  const otherLines = [
    budgets.length > 0
      ? `Budget: ${budgets.map((b) => b.sourceQuote).join(', ')}`
      : 'Budget: To be confirmed',
    hosting.length > 0
      ? `Domain & Hosting: ${hosting.map((h) => h.sourceQuote).join(', ')}`
      : 'Domain & Hosting: To be confirmed',
  ];
  if (currentPractices.length > 0) {
    otherLines.push(
      `Current Workflow Context (not assumed as requested scope): ${currentPractices.map((cp) => `"${cp.sourceQuote}"`).join('; ')}`
    );
  }

  return {
    overview: overviewParts.join('\n'),
    requirements: requirementLines.join('\n'),
    features: featureText,
    designPreferences: designText,
    deadline: deadlineText,
    otherDetails: otherLines.join('\n'),
    lastGeneratedAt: new Date().toISOString(),
  };
}

/**
 * Generates Deliverables Checklist split strictly into Confirmed, To be confirmed, and Missing.
 */
export function generateDeliverablesFromFindings(findings) {
  const active = findings.filter((f) => f.accepted !== false);

  const confirmed = [];
  const toBeConfirmed = [];
  const missing = [];

  for (const f of active) {
    if (f.type === 'current_practice') continue;

    if (f.label === 'confirmed') {
      if (['deliverable', 'feature', 'pages', 'hosting', 'definition_of_done'].includes(f.type)) {
        confirmed.push({
          id: normalizeId('dc', confirmed.length),
          title: f.title.replace(/^(Deliverable|Feature|Pages specified):\s*/i, ''),
          sourceQuote: f.sourceQuote,
          completed: false,
          findingId: f.id,
        });
      }
    } else if (f.label === 'unclear') {
      toBeConfirmed.push({
        id: normalizeId('du', toBeConfirmed.length),
        title: f.title,
        reason: f.text,
        sourceQuote: f.sourceQuote,
        completed: false,
        findingId: f.id,
      });
    } else if (f.label === 'missing') {
      missing.push({
        id: normalizeId('dm', missing.length),
        title: f.title,
        reason: f.text,
        completed: false,
        findingId: f.id,
      });
    }
  }

  return { confirmed, toBeConfirmed, missing };
}

/**
 * Generates prioritized clarification questions from Unclear and Missing findings.
 */
export function generateQuestionsFromFindings(findings) {
  const active = findings.filter((f) => f.accepted !== false && (f.label === 'unclear' || f.label === 'missing'));

  const priorityRank = (f) => {
    if (['deadline', 'deliverable', 'payment'].includes(f.type)) return 1;
    if (['feature', 'pages', 'content_owner', 'design'].includes(f.type)) return 2;
    return 3;
  };

  const sorted = [...active].sort((a, b) => priorityRank(a) - priorityRank(b));

  const seenQuestions = new Set();
  const questions = [];

  for (const f of sorted) {
    const qText = f.suggestedQuestion || `Could you clarify: ${f.title}?`;
    const key = qText.toLowerCase();
    if (seenQuestions.has(key)) continue;
    seenQuestions.add(key);

    const rank = priorityRank(f);
    questions.push({
      id: normalizeId('q', questions.length),
      priorityLevel: rank === 1 ? 'High' : rank === 2 ? 'Medium' : 'Standard',
      text: qText,
      linkedFindingId: f.id,
      linkedType: f.type,
      sourceLabel: f.label,
      selected: rank <= 2 || questions.length < 5,
      answer: '',
    });
  }

  return questions.slice(0, 10);
}

/**
 * Full initial analysis of an original client request (kept strictly unchanged).
 */
export function analyzeClientRequest(rawRequestText, projectMeta = {}) {
  const originalRequest = rawRequestText ?? '';
  const preScan = runRuleBasedPreScan(originalRequest);
  const extracted = extractFindingsFromText(originalRequest, 'request');
  const missing = buildMissingFindings(extracted);
  const findings = validateFindingQuotes([...extracted, ...missing], originalRequest, '');

  const brief = generateBriefFromFindings(findings, projectMeta);
  const deliverables = generateDeliverablesFromFindings(findings);
  const questions = generateQuestionsFromFindings(findings);

  return {
    originalRequest,
    preScan,
    findings,
    brief,
    deliverables,
    questions,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Re-analyzes originalRequest + new client answers while preserving originalRequest untouched.
 * Upgraded details replace resolved Unclear/Missing items and return a clear diff summary.
 */
export function reanalyzeProjectWithAnswers({
  originalRequest,
  projectMeta = {},
  previousFindings = [],
  newAnswersText,
  previousAnswersCombined = '',
}) {
  const combinedAnswers = [previousAnswersCombined, newAnswersText]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join('\n\n');

  const requestFindings = extractFindingsFromText(originalRequest, 'request');
  const answerFindings = extractFindingsFromText(combinedAnswers, 'client_answers');

  // Merge: confirmed items from client_answers supersede unclear items of the same type
  const answerConfirmedTypes = new Set(
    answerFindings.filter((f) => f.label === 'confirmed').map((f) => f.type)
  );

  const mergedBase = [
    ...requestFindings.filter(
      (f) => !(f.label === 'unclear' && answerConfirmedTypes.has(f.type))
    ),
    ...answerFindings,
  ];

  // Deduplicate identical titles + types while keeping distinct features
  const deduped = [];
  const seenKey = new Set();
  for (const item of mergedBase) {
    const key = `${item.label}:${item.type}:${item.title.toLowerCase()}`;
    if (seenKey.has(key)) continue;
    seenKey.add(key);
    deduped.push(item);
  }

  const missing = buildMissingFindings(deduped);
  const findings = validateFindingQuotes([...deduped, ...missing], originalRequest, combinedAnswers);

  const brief = generateBriefFromFindings(findings, projectMeta);
  const deliverables = generateDeliverablesFromFindings(findings);
  const questions = generateQuestionsFromFindings(findings);

  const prevConfirmed = previousFindings.filter((f) => f.label === 'confirmed').length;
  const prevUnclear = previousFindings.filter((f) => f.label === 'unclear').length;
  const prevMissing = previousFindings.filter((f) => f.label === 'missing').length;

  const nextConfirmed = findings.filter((f) => f.label === 'confirmed').length;
  const nextUnclear = findings.filter((f) => f.label === 'unclear').length;
  const nextMissing = findings.filter((f) => f.label === 'missing').length;

  return {
    originalRequest,
    combinedAnswers,
    findings,
    brief,
    deliverables,
    questions,
    reanalysisDiff: {
      confirmedDelta: nextConfirmed - prevConfirmed,
      resolvedUnclearCount: Math.max(0, prevUnclear - nextUnclear),
      resolvedMissingCount: Math.max(0, prevMissing - nextMissing),
      remainingOpenCount: nextUnclear + nextMissing,
      updatedAt: new Date().toISOString(),
    },
  };
}
