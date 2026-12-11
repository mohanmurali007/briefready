import { analyzeClientRequest, reanalyzeProjectWithAnswers } from '../services/analyzerEngine.js';

export function createInitialSeedProjects() {
  // Project 1: Needs Clarification (Step 4 example analyzed)
  const bakeryReq = 'Build a modern bakery website quickly with online ordering.';
  const bakeryMeta = {
    name: 'Sweet Crumb Bakery Website',
    clientName: 'Maya Lin',
    category: 'Website',
    description: 'Initial inbound WhatsApp enquiry from local artisan bakery owner.',
  };
  const bakeryAnalysis = analyzeClientRequest(bakeryReq, bakeryMeta);

  // Project 2: Completed (Went through Step 9 Client Answers & Re-analysis)
  const clinicReq =
    'Customers currently contact us on WhatsApp. Build a clean portfolio site with Home, About, and Contact pages by 25 January 2027. I will provide all photos and text.';
  const clinicMeta = {
    name: 'Kiran Studio Portfolio',
    clientName: 'Kiran Patel',
    category: 'Portfolio / Landing Page',
    description: 'Photography & architectural portfolio website.',
  };
  const clinicInitial = analyzeClientRequest(clinicReq, clinicMeta);
  const clinicReply =
    'Visual style should use warm cream and dark brown like https://studio-kiran.example.com. Budget is ₹35,000. We already have a GoDaddy domain and hosting. Project is ready when live on our domain and tested on mobile.';
  const clinicReanalyzed = reanalyzeProjectWithAnswers({
    originalRequest: clinicReq,
    projectMeta: clinicMeta,
    previousFindings: clinicInitial.findings,
    newAnswersText: clinicReply,
    previousAnswersCombined: '',
  });

  // Project 3: In Review (Shop App S-02)
  const shopReq =
    'Hello, we want an app for our shop where customers can order. Maybe also delivery tracking. Budget is flexible. Let me know.';
  const shopMeta = {
    name: 'FreshMart Shop App',
    clientName: 'Ananya Verma',
    category: 'Mobile App',
    description: 'Grocery shop customer ordering inquiry received by email.',
  };
  const shopAnalysis = analyzeClientRequest(shopReq, shopMeta);

  return [
    {
      id: 'proj-sweet-crumb',
      ...bakeryMeta,
      status: 'Needs Clarification',
      createdAt: '2026-12-10T10:15:00.000Z',
      updatedAt: '2026-12-10T10:20:00.000Z',
      originalRequest: bakeryReq,
      findings: bakeryAnalysis.findings,
      preScan: bakeryAnalysis.preScan,
      brief: bakeryAnalysis.brief,
      deliverables: bakeryAnalysis.deliverables,
      questions: bakeryAnalysis.questions,
      answerHistory: [],
      combinedAnswers: '',
      lastReanalysisDiff: null,
    },
    {
      id: 'proj-freshmart-app',
      ...shopMeta,
      status: 'In Review',
      createdAt: '2026-12-09T14:30:00.000Z',
      updatedAt: '2026-12-09T15:05:00.000Z',
      originalRequest: shopReq,
      findings: shopAnalysis.findings,
      preScan: shopAnalysis.preScan,
      brief: shopAnalysis.brief,
      deliverables: shopAnalysis.deliverables,
      questions: shopAnalysis.questions,
      answerHistory: [],
      combinedAnswers: '',
      lastReanalysisDiff: null,
    },
    {
      id: 'proj-kiran-studio',
      ...clinicMeta,
      status: 'Completed',
      createdAt: '2026-12-07T09:00:00.000Z',
      updatedAt: '2026-12-08T17:45:00.000Z',
      originalRequest: clinicReq,
      findings: clinicReanalyzed.findings,
      preScan: clinicInitial.preScan,
      brief: clinicReanalyzed.brief,
      deliverables: clinicReanalyzed.deliverables,
      questions: clinicReanalyzed.questions,
      answerHistory: [
        {
          id: 'round-1',
          round: 1,
          submittedAt: '2026-12-08T17:40:00.000Z',
          answersText: clinicReply,
          summary: clinicReanalyzed.reanalysisDiff,
        },
      ],
      combinedAnswers: clinicReply,
      lastReanalysisDiff: clinicReanalyzed.reanalysisDiff,
    },
  ];
}
