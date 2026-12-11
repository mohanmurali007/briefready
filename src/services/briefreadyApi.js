import {
  analyzeClientRequest,
  generateBriefFromFindings,
  generateDeliverablesFromFindings,
  generateQuestionsFromFindings,
  reanalyzeProjectWithAnswers,
  validateFindingQuotes,
} from './analyzerEngine.js';
import { createInitialSeedProjects } from '../data/seedProjects.js';

const STORAGE_PROJECTS_KEY = 'briefready_projects_v1';
const STORAGE_API_CONFIG_KEY = 'briefready_api_config_v1';

/**
 * Reads runtime + build-time API configuration.
 * Supports either a custom REST base URL (VITE_API_BASE_URL)
 * or Supabase Edge Functions (VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY).
 */
export function getApiConfig() {
  let saved = {};
  try {
    const raw = localStorage.getItem(STORAGE_API_CONFIG_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    saved = {};
  }

  return {
    mode: saved.mode || (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_SUPABASE_URL ? 'remote' : 'local'),
    apiBaseUrl: (saved.apiBaseUrl ?? import.meta.env.VITE_API_BASE_URL ?? '').trim(),
    supabaseUrl: (saved.supabaseUrl ?? import.meta.env.VITE_SUPABASE_URL ?? '').trim(),
    supabaseAnonKey: (saved.supabaseAnonKey ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim(),
  };
}

export function saveApiConfig(config) {
  try {
    localStorage.setItem(STORAGE_API_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function getEndpointUrl(path) {
  const cfg = getApiConfig();
  if (cfg.mode !== 'remote') return null;

  if (cfg.apiBaseUrl) {
    return `${cfg.apiBaseUrl.replace(/\/$/, '')}${path}`;
  }
  if (cfg.supabaseUrl) {
    const fnName = path.replace(/^\//, '');
    return `${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/${fnName}`;
  }
  return null;
}

function getRequestHeaders() {
  const cfg = getApiConfig();
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.supabaseAnonKey) {
    headers.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
    headers.apikey = cfg.supabaseAnonKey;
  }
  return headers;
}

/**
 * Normalizes backend JSON (Appendix B format) into BriefReady frontend state,
 * enforcing strict quote verification on every finding.
 */
function normalizeRemoteAnalysisResponse(payload, rawText, answersText, projectMeta) {
  if (!payload || !Array.isArray(payload.findings)) {
    throw new Error('Malformed backend analysis payload: missing findings array.');
  }

  const rawFindings = payload.findings
    .filter((f) => ['confirmed', 'unclear', 'missing'].includes(f.label))
    .map((f, idx) => ({
      id: f.id || `remote-${idx}-${Date.now()}`,
      label: f.label,
      type: f.type || 'general',
      title: f.title || f.text || 'Extracted finding',
      text: f.text || f.title || '',
      sourceQuote: f.source_quote ?? f.sourceQuote ?? null,
      sourceOrigin: f.source_origin ?? f.sourceOrigin ?? 'request',
      decisionState: f.decision_state ?? f.decisionState ?? 'requested',
      origin: f.origin || 'ai',
      accepted: true,
      why: f.why || '',
      suggestedQuestion: f.suggested_question ?? f.suggestedQuestion,
    }));

  const validatedFindings = validateFindingQuotes(rawFindings, rawText, answersText);

  const brief = payload.brief
    ? {
        overview: payload.brief.overview || 'To be confirmed',
        requirements: payload.brief.requirements || 'To be confirmed',
        features: payload.brief.features || 'To be confirmed',
        designPreferences: payload.brief.designPreferences || 'To be confirmed',
        deadline: payload.brief.deadline || 'To be confirmed',
        otherDetails: payload.brief.otherDetails || 'To be confirmed',
        lastGeneratedAt: new Date().toISOString(),
      }
    : generateBriefFromFindings(validatedFindings, projectMeta);

  const deliverables = payload.deliverables || generateDeliverablesFromFindings(validatedFindings);
  const questions = Array.isArray(payload.questions)
    ? payload.questions.map((q, idx) => ({
        id: q.id || `rq-${idx}`,
        priorityLevel: q.priority === 1 || q.priorityLevel === 'High' ? 'High' : q.priority === 2 || q.priorityLevel === 'Medium' ? 'Medium' : 'Standard',
        text: q.text,
        linkedFindingId: q.linkedFindingId || null,
        linkedType: q.linkedType || 'general',
        sourceLabel: q.sourceLabel || 'unclear',
        selected: q.selected ?? idx < 5,
        answer: q.answer || '',
      }))
    : generateQuestionsFromFindings(validatedFindings);

  return { validatedFindings, brief, deliverables, questions };
}

/**
 * Calls POST /analyze-request (or Supabase Edge Function) with graceful fallback.
 */
export async function analyzeRequestApi({ projectId, projectMeta, rawText }) {
  const endpoint = getEndpointUrl('/analyze-request');

  if (endpoint) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
          project_id: projectId,
          project_meta: projectMeta,
          raw_request: rawText,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`API ${res.status}: ${errText || res.statusText}`);
      }

      const data = await res.json();
      const normalized = normalizeRemoteAnalysisResponse(data, rawText, '', projectMeta);

      return {
        originalRequest: rawText,
        findings: normalized.validatedFindings,
        brief: normalized.brief,
        deliverables: normalized.deliverables,
        questions: normalized.questions,
        analyzedAt: new Date().toISOString(),
        engineMode: 'remote',
        fallbackNotice: null,
      };
    } catch (error) {
      const localResult = analyzeClientRequest(rawText, projectMeta);
      return {
        ...localResult,
        engineMode: 'local-fallback',
        fallbackNotice: `Backend API unavailable (${error.message}). Analysed safely using BriefReady rule-based engine.`,
      };
    }
  }

  // Simulate crisp async API latency for local interactive UX
  await new Promise((r) => setTimeout(r, 320));
  const localResult = analyzeClientRequest(rawText, projectMeta);
  return {
    ...localResult,
    engineMode: 'local',
    fallbackNotice: null,
  };
}

/**
 * Calls POST /reanalyze-request with original unchanged text + client replies.
 */
export async function reanalyzeWithAnswersApi({
  projectId,
  projectMeta,
  originalRequest,
  previousFindings,
  newAnswersText,
  previousAnswersCombined,
}) {
  const endpoint = getEndpointUrl('/reanalyze-request');

  if (endpoint) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
          project_id: projectId,
          project_meta: projectMeta,
          original_request: originalRequest,
          previous_findings: previousFindings,
          client_answers: newAnswersText,
          previous_answers_combined: previousAnswersCombined,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`API ${res.status}`);
      }

      const data = await res.json();
      const combinedAnswers = [previousAnswersCombined, newAnswersText]
        .map((s) => (s || '').trim())
        .filter(Boolean)
        .join('\n\n');
      const normalized = normalizeRemoteAnalysisResponse(
        data,
        originalRequest,
        combinedAnswers,
        projectMeta
      );

      const prevConfirmed = previousFindings.filter((f) => f.label === 'confirmed').length;
      const prevUnclear = previousFindings.filter((f) => f.label === 'unclear').length;
      const prevMissing = previousFindings.filter((f) => f.label === 'missing').length;
      const nextConfirmed = normalized.validatedFindings.filter((f) => f.label === 'confirmed').length;
      const nextUnclear = normalized.validatedFindings.filter((f) => f.label === 'unclear').length;
      const nextMissing = normalized.validatedFindings.filter((f) => f.label === 'missing').length;

      return {
        originalRequest,
        combinedAnswers,
        findings: normalized.validatedFindings,
        brief: normalized.brief,
        deliverables: normalized.deliverables,
        questions: normalized.questions,
        reanalysisDiff: {
          confirmedDelta: nextConfirmed - prevConfirmed,
          resolvedUnclearCount: Math.max(0, prevUnclear - nextUnclear),
          resolvedMissingCount: Math.max(0, prevMissing - nextMissing),
          remainingOpenCount: nextUnclear + nextMissing,
          updatedAt: new Date().toISOString(),
        },
        engineMode: 'remote',
        fallbackNotice: null,
      };
    } catch (error) {
      const localResult = reanalyzeProjectWithAnswers({
        originalRequest,
        projectMeta,
        previousFindings,
        newAnswersText,
        previousAnswersCombined,
      });
      return {
        ...localResult,
        engineMode: 'local-fallback',
        fallbackNotice: `Backend API unavailable (${error.message}). Re-analysed locally with exact quote verification.`,
      };
    }
  }

  await new Promise((r) => setTimeout(r, 340));
  const localResult = reanalyzeProjectWithAnswers({
    originalRequest,
    projectMeta,
    previousFindings,
    newAnswersText,
    previousAnswersCombined,
  });
  return {
    ...localResult,
    engineMode: 'local',
    fallbackNotice: null,
  };
}

/**
 * Loads projects from local storage (or remote endpoint when enabled) with initial sample projects.
 */
export function loadStoredProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to initial seed data
  }
  const seeded = createInitialSeedProjects();
  saveStoredProjects(seeded);
  return seeded;
}

export function saveStoredProjects(projects) {
  try {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetSeedProjects() {
  const seeded = createInitialSeedProjects();
  saveStoredProjects(seeded);
  return seeded;
}
