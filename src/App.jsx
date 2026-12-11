import React, { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader.jsx';
import { ApiConfigModal } from './components/ApiConfigModal.jsx';
import { RoleSelectionPage } from './pages/RoleSelectionPage.jsx';
import { ClientGuidedPage } from './pages/ClientGuidedPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { CreateProjectPage } from './pages/CreateProjectPage.jsx';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage.jsx';
import { MyProjectsPage } from './pages/MyProjectsPage.jsx';
import {
  analyzeRequestApi,
  getApiConfig,
  loadStoredProjects,
  reanalyzeWithAnswersApi,
  resetSeedProjects,
  saveStoredProjects,
} from './services/briefreadyApi.js';
import {
  findExactQuote,
  generateBriefFromFindings,
  generateDeliverablesFromFindings,
  generateQuestionsFromFindings,
} from './services/analyzerEngine.js';

export function App() {
  const [role, setRole] = useState(null); // null | 'freelancer' | 'client'
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'new-project' | 'projects' | 'workspace'
  const [projects, setProjects] = useState(() => loadStoredProjects());
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [workspaceTab, setWorkspaceTab] = useState('analysis');
  const [isBusy, setIsBusy] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState(null);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [apiMode, setApiMode] = useState(() => getApiConfig().mode);

  useEffect(() => {
    saveStoredProjects(projects);
  }, [projects]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;

  const updateProjectById = (projectId, updater) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const next = typeof updater === 'function' ? updater(p) : { ...p, ...updater };
        return { ...next, updatedAt: new Date().toISOString() };
      })
    );
  };

  // Step 3 -> Create project record and go to Step 4 (Enter Request)
  const handleCreateProject = (meta) => {
    const newId = `proj-${Date.now()}`;
    const newProject = {
      id: newId,
      ...meta,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      originalRequest: '',
      findings: [],
      preScan: null,
      brief: null,
      deliverables: null,
      questions: [],
      answerHistory: [],
      combinedAnswers: '',
      lastReanalysisDiff: null,
    };
    setProjects((prev) => [newProject, ...prev]);
    setActiveProjectId(newId);
    setWorkspaceTab('request');
    setFallbackNotice(null);
    setView('workspace');
  };

  // Step 4 -> Analyze Request -> Step 5
  const handleAnalyzeRequest = async (rawRequestText) => {
    if (!activeProject) return;
    setIsBusy(true);
    setFallbackNotice(null);

    try {
      const result = await analyzeRequestApi({
        projectId: activeProject.id,
        projectMeta: {
          name: activeProject.name,
          clientName: activeProject.clientName,
          category: activeProject.category,
        },
        rawText: rawRequestText,
      });

      const openCount = result.findings.filter(
        (f) => f.label === 'unclear' || f.label === 'missing'
      ).length;

      updateProjectById(activeProject.id, {
        originalRequest: result.originalRequest,
        preScan: result.preScan || null,
        findings: result.findings,
        brief: result.brief,
        deliverables: result.deliverables,
        questions: result.questions,
        status: openCount > 0 ? 'Needs Clarification' : 'In Review',
      });

      if (result.fallbackNotice) {
        setFallbackNotice(result.fallbackNotice);
      }
      setWorkspaceTab('analysis');
    } finally {
      setIsBusy(false);
    }
  };

  // Helper to refresh downstream brief/deliverables/questions when findings change
  const syncDerivedFromFindings = (project, nextFindings) => {
    const nextBrief = generateBriefFromFindings(nextFindings, project);
    const nextDeliverables = generateDeliverablesFromFindings(nextFindings);
    const nextQuestions = generateQuestionsFromFindings(nextFindings);
    const hasOpen = nextFindings.some((f) => f.label === 'unclear' || f.label === 'missing');
    return {
      findings: nextFindings,
      brief: nextBrief,
      deliverables: nextDeliverables,
      questions: nextQuestions,
      status:
        project.status === 'Completed' && !hasOpen
          ? 'Completed'
          : hasOpen
            ? 'Needs Clarification'
            : 'In Review',
    };
  };

  const handleChangeFindingLabel = (findingId, nextLabel) => {
    if (!activeProject) return;
    const nextFindings = (activeProject.findings || []).map((f) =>
      f.id === findingId ? { ...f, label: nextLabel } : f
    );
    updateProjectById(activeProject.id, (p) => ({
      ...p,
      ...syncDerivedFromFindings(p, nextFindings),
    }));
  };

  const handleRemoveFinding = (findingId) => {
    if (!activeProject) return;
    const nextFindings = (activeProject.findings || []).filter((f) => f.id !== findingId);
    updateProjectById(activeProject.id, (p) => ({
      ...p,
      ...syncDerivedFromFindings(p, nextFindings),
    }));
  };

  const handleAddManualFinding = ({ label, title, sourceQuote }) => {
    if (!activeProject) return;
    let matchInfo = null;
    if (sourceQuote && label !== 'missing') {
      matchInfo = findExactQuote(activeProject.originalRequest, sourceQuote);
    }

    const manual = {
      id: `manual-${Date.now()}`,
      label,
      type: 'feature',
      title,
      text: matchInfo
        ? `Confirmed from phrase "${matchInfo.exactQuote}".`
        : 'Added manually by freelancer during review.',
      sourceQuote: matchInfo ? matchInfo.exactQuote : null,
      sourceOrigin: 'request',
      sourceStart: matchInfo ? matchInfo.start : null,
      sourceEnd: matchInfo ? matchInfo.end : null,
      decisionState: label === 'confirmed' ? 'requested' : 'undecided',
      origin: 'user',
      accepted: true,
    };

    const nextFindings = [...(activeProject.findings || []), manual];
    updateProjectById(activeProject.id, (p) => ({
      ...p,
      ...syncDerivedFromFindings(p, nextFindings),
    }));
  };

  const handleSaveBrief = (updatedBrief) => {
    if (!activeProject) return;
    updateProjectById(activeProject.id, { brief: updatedBrief });
  };

  const handleRegenerateBrief = () => {
    if (!activeProject) return;
    const rebuilt = generateBriefFromFindings(activeProject.findings || [], activeProject);
    updateProjectById(activeProject.id, { brief: rebuilt });
  };

  const handleUpdateDeliverables = (updatedDeliverables) => {
    if (!activeProject) return;
    updateProjectById(activeProject.id, { deliverables: updatedDeliverables });
  };

  const handleUpdateQuestions = (updatedQuestions) => {
    if (!activeProject) return;
    updateProjectById(activeProject.id, { questions: updatedQuestions });
  };

  // Step 9 -> Re-analyze with client answers
  const handleSubmitAnswers = async (answersText) => {
    if (!activeProject) return;
    setIsBusy(true);
    setFallbackNotice(null);

    try {
      const result = await reanalyzeWithAnswersApi({
        projectId: activeProject.id,
        projectMeta: {
          name: activeProject.name,
          clientName: activeProject.clientName,
          category: activeProject.category,
        },
        originalRequest: activeProject.originalRequest,
        previousFindings: activeProject.findings || [],
        newAnswersText: answersText,
        previousAnswersCombined: activeProject.combinedAnswers || '',
      });

      const openRemaining = result.findings.filter(
        (f) => f.label === 'unclear' || f.label === 'missing'
      ).length;

      const nextRound = (activeProject.answerHistory?.length || 0) + 1;
      const historyEntry = {
        id: `round-${nextRound}-${Date.now()}`,
        round: nextRound,
        submittedAt: new Date().toISOString(),
        answersText,
        summary: result.reanalysisDiff,
      };

      updateProjectById(activeProject.id, (p) => ({
        ...p,
        findings: result.findings,
        brief: result.brief,
        deliverables: result.deliverables,
        questions: result.questions,
        combinedAnswers: result.combinedAnswers,
        answerHistory: [...(p.answerHistory || []), historyEntry],
        lastReanalysisDiff: result.reanalysisDiff,
        status: openRemaining === 0 ? 'Completed' : 'In Review',
      }));

      if (result.fallbackNotice) {
        setFallbackNotice(result.fallbackNotice);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdateStatus = (status) => {
    if (!activeProject) return;
    updateProjectById(activeProject.id, { status });
  };

  const handleOpenProject = (projectId, targetTab = null) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    setActiveProjectId(projectId);
    setFallbackNotice(null);
    if (targetTab) {
      setWorkspaceTab(targetTab);
    } else if (!target.originalRequest) {
      setWorkspaceTab('request');
    } else {
      setWorkspaceTab('analysis');
    }
    setView('workspace');
  };

  const handleDeleteProject = (projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (activeProjectId === projectId) {
      setActiveProjectId(null);
      setView('projects');
    }
  };

  const handleClientHandOff = (composedRequest) => {
    const newId = `proj-guided-${Date.now()}`;
    const newProject = {
      id: newId,
      name: 'Client Guided Request',
      clientName: '',
      category: 'Website',
      description: 'Created via Client Guided Intake',
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      originalRequest: composedRequest,
      findings: [],
      preScan: null,
      brief: null,
      deliverables: null,
      questions: [],
      answerHistory: [],
      combinedAnswers: '',
      lastReanalysisDiff: null,
    };
    setProjects((prev) => [newProject, ...prev]);
    setRole('freelancer');
    setActiveProjectId(newId);
    setWorkspaceTab('request');
    setView('workspace');
  };

  // Step 1: Role Selection
  if (role === null) {
    return (
      <RoleSelectionPage
        onSelectRole={(chosen) => {
          setRole(chosen);
          if (chosen === 'freelancer') setView('dashboard');
        }}
      />
    );
  }

  // Client/User Guided Path
  if (role === 'client') {
    return (
      <ClientGuidedPage
        onBackToRoles={() => setRole(null)}
        onHandOffToFreelancer={handleClientHandOff}
      />
    );
  }

  // Freelancer Workspace (Steps 2-10)
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppHeader
        currentView={view}
        onNavigate={(nextView) => {
          setFallbackNotice(null);
          setView(nextView);
        }}
        onSwitchRole={() => setRole(null)}
        onOpenApiModal={() => setApiModalOpen(true)}
        apiMode={apiMode}
        projectCount={projects.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {view === 'dashboard' && (
          <DashboardPage
            projects={projects}
            onCreateNew={() => setView('new-project')}
            onOpenProject={(id) => handleOpenProject(id, 'analysis')}
            onViewAllProjects={() => setView('projects')}
          />
        )}

        {view === 'new-project' && (
          <CreateProjectPage
            onCancel={() => setView('dashboard')}
            onContinue={handleCreateProject}
          />
        )}

        {view === 'projects' && (
          <MyProjectsPage
            projects={projects}
            onCreateNew={() => setView('new-project')}
            onViewProject={(id) => {
              const target = projects.find((p) => p.id === id);
              handleOpenProject(id, target?.originalRequest ? 'brief' : 'request');
            }}
            onReopenProject={(id) => handleOpenProject(id, 'analysis')}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {view === 'workspace' && activeProject && (
          <ProjectWorkspacePage
            project={activeProject}
            activeTab={workspaceTab}
            onTabChange={setWorkspaceTab}
            onBackToProjects={() => setView('projects')}
            isBusy={isBusy}
            fallbackNotice={fallbackNotice}
            onAnalyzeRequest={handleAnalyzeRequest}
            onUpdateProjectMeta={(meta) => updateProjectById(activeProject.id, meta)}
            onChangeFindingLabel={handleChangeFindingLabel}
            onRemoveFinding={handleRemoveFinding}
            onAddManualFinding={handleAddManualFinding}
            onSaveBrief={handleSaveBrief}
            onRegenerateBrief={handleRegenerateBrief}
            onUpdateDeliverables={handleUpdateDeliverables}
            onUpdateQuestions={handleUpdateQuestions}
            onSubmitAnswers={handleSubmitAnswers}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </main>

      <ApiConfigModal
        isOpen={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        onConfigSaved={(cfg) => setApiMode(cfg.mode)}
        onResetDemoData={() => {
          const reset = resetSeedProjects();
          setProjects(reset);
          setActiveProjectId(null);
          setView('dashboard');
        }}
      />
    </div>
  );
}

export default App;
