import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  FileText,
  HelpCircle,
  MessageSquareQuote,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { ProjectStatusBadge } from '../components/StatusBadge.jsx';
import { EnterRequestPage } from './EnterRequestPage.jsx';
import { AnalysisResultsTab } from '../components/workspace/AnalysisResultsTab.jsx';
import { ProjectBriefTab } from '../components/workspace/ProjectBriefTab.jsx';
import { DeliverablesTab } from '../components/workspace/DeliverablesTab.jsx';
import { QuestionsTab } from '../components/workspace/QuestionsTab.jsx';
import { ReanalysisTab } from '../components/workspace/ReanalysisTab.jsx';

const TABS = [
  { id: 'request', label: 'Original Request', icon: MessageSquareQuote },
  { id: 'analysis', label: 'Analysis Results', icon: FileSearch },
  { id: 'brief', label: 'Project Brief', icon: FileText },
  { id: 'deliverables', label: 'Deliverables', icon: ClipboardList },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
  { id: 'reanalysis', label: 'Client Answers', icon: RefreshCw },
];

export function ProjectWorkspacePage({
  project,
  activeTab,
  onTabChange,
  onBackToProjects,
  isBusy,
  fallbackNotice,
  onAnalyzeRequest,
  onUpdateProjectMeta,
  onChangeFindingLabel,
  onRemoveFinding,
  onAddManualFinding,
  onSaveBrief,
  onRegenerateBrief,
  onUpdateDeliverables,
  onUpdateQuestions,
  onSubmitAnswers,
  onUpdateStatus,
}) {
  const hasAnalysis = Boolean(project.originalRequest && project.findings?.length);

  return (
    <div className="space-y-6">
      {/* Top Project Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToProjects}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to My Projects
            </button>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {project.name}
              </h1>
              <ProjectStatusBadge status={project.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>{project.category}</span>
              {project.clientName && <span>Client: {project.clientName}</span>}
              {project.description && (
                <span className="truncate max-w-md">{project.description}</span>
              )}
            </div>
          </div>

          {/* Quick Status Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="workspace-status" className="text-xs font-semibold text-slate-500">
              Status:
            </label>
            <select
              id="workspace-status"
              value={project.status}
              onChange={(e) => onUpdateStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="Draft">Draft</option>
              <option value="Needs Clarification">Needs Clarification</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Stepper / Tab Navigation */}
        {hasAnalysis && (
          <nav
            aria-label="Project workflow steps"
            className="mt-5 flex gap-1.5 overflow-x-auto border-t border-slate-100 pt-4 pb-1 sm:flex-wrap sm:overflow-visible"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {fallbackNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      {/* Active Step Content */}
      {(!hasAnalysis || activeTab === 'request') && (
        <EnterRequestPage
          project={project}
          isAnalyzing={isBusy}
          isExistingAnalysis={hasAnalysis}
          onBack={() => (hasAnalysis ? onTabChange('analysis') : onBackToProjects())}
          onAnalyze={onAnalyzeRequest}
          onUpdateProjectMeta={onUpdateProjectMeta}
        />
      )}

      {hasAnalysis && activeTab === 'analysis' && (
        <AnalysisResultsTab
          project={project}
          onChangeFindingLabel={onChangeFindingLabel}
          onRemoveFinding={onRemoveFinding}
          onAddManualFinding={onAddManualFinding}
          onProceedToBrief={() => onTabChange('brief')}
        />
      )}

      {hasAnalysis && activeTab === 'brief' && (
        <ProjectBriefTab
          project={project}
          onSaveBrief={onSaveBrief}
          onRegenerateBrief={onRegenerateBrief}
          onProceedToDeliverables={() => onTabChange('deliverables')}
        />
      )}

      {hasAnalysis && activeTab === 'deliverables' && (
        <DeliverablesTab
          project={project}
          onUpdateDeliverables={onUpdateDeliverables}
          onProceedToQuestions={() => onTabChange('questions')}
        />
      )}

      {hasAnalysis && activeTab === 'questions' && (
        <QuestionsTab
          project={project}
          onUpdateQuestions={onUpdateQuestions}
          onProceedToReanalysis={() => onTabChange('reanalysis')}
        />
      )}

      {hasAnalysis && activeTab === 'reanalysis' && (
        <ReanalysisTab
          project={project}
          isReanalyzing={isBusy}
          onSubmitAnswers={onSubmitAnswers}
          onViewBrief={() => onTabChange('brief')}
          onViewAnalysis={() => onTabChange('analysis')}
        />
      )}

      {/* Mark complete quick bar if all gaps closed */}
      {hasAnalysis &&
        project.status !== 'Completed' &&
        (project.findings || []).every((f) => f.label === 'confirmed') && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              All findings are confirmed! Ready to mark this project as Completed.
            </div>
            <button
              type="button"
              onClick={() => onUpdateStatus('Completed')}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Mark Completed
            </button>
          </div>
        )}
    </div>
  );
}
