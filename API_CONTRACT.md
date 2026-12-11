# BriefReady Backend API Contract

The frontend connects through `src/services/briefreadyApi.js`.

## Environment Variables (Optional)

Create `.env.local` in `briefready/` (or configure via the UI **Backend API** modal):

```env
# Option A: Supabase Edge Functions
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Option B: Custom REST backend
VITE_API_BASE_URL=http://localhost:8787/api
```

When neither is configured (or if the backend is unavailable/rate-limited), the app degrades gracefully to `src/services/analyzerEngine.js` while keeping all exact-quote validation rules active.

## Endpoints

### 1. `POST /analyze-request` (or `/functions/v1/analyze-request`)

**Request:**
```json
{
  "project_id": "proj-123",
  "project_meta": {
    "name": "Sweet Crumb Bakery Website",
    "clientName": "Maya Lin",
    "category": "Website"
  },
  "raw_request": "Build a modern bakery website quickly with online ordering."
}
```

**Expected Response:**
```json
{
  "findings": [
    {
      "label": "confirmed",
      "type": "deliverable",
      "title": "Deliverable: Bakery website",
      "text": "Custom business website explicitly requested.",
      "source_quote": "bakery website",
      "decision_state": "requested"
    },
    {
      "label": "unclear",
      "type": "deadline",
      "title": "Unclear timeline: \"quickly\"",
      "text": "No date or duration specified.",
      "source_quote": "quickly",
      "suggested_question": "By what exact date do you need the project live?"
    },
    {
      "label": "missing",
      "type": "content_owner",
      "title": "Content owner (text, photos & logo)",
      "text": "Not mentioned in the request.",
      "source_quote": null
    }
  ],
  "questions": [
    {
      "priority": 1,
      "text": "By what exact date do you need the project live?"
    }
  ]
}
```

### 2. `POST /reanalyze-request` (or `/functions/v1/reanalyze-request`)

**Request:**
```json
{
  "project_id": "proj-123",
  "project_meta": { "name": "Sweet Crumb Bakery Website", "category": "Website" },
  "original_request": "Build a modern bakery website quickly with online ordering.",
  "previous_findings": [],
  "client_answers": "Launch by 25 January 2027. Pages: Home, Menu, Contact.",
  "previous_answers_combined": ""
}
```

### Frontend Traceability Safeguard

Before displaying any remote finding, `validateFindingQuotes()` verifies that every `confirmed` and `unclear` `source_quote` appears verbatim in `original_request` or `client_answers`. Invalid quotes are automatically downgraded so hallucinated quotes are never surfaced to users.
