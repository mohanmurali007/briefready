import React from 'react';
import {
  Plus,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Clock,
  Sparkles,
  FileSearch,
} from 'lucide-react';
import { ProjectStatusBadge } from '../components/StatusBadge.jsx';
import { formatDateShort } from '../utils/formatters.js';

export function DashboardPage({
  projects,
  onCreateNew,
  onOpenProject,
  onViewAllProjects,
}) {
  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const needingClarification = projects.filter(
    (p) => p.status === 'Needs Clarification'
  ).length;

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 5);

  const stats = [
    {
      label: 'Total Projects',
      value: totalProjects,
      sub: 'Saved workspaces',
      icon: FolderOpen,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Completed Projects',
      value: completedProjects,
      sub: 'Confirmed & brief ready',
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Needing Clarification',
      value: needingClarification,
      sub: 'Awaiting client answers',
      icon: AlertCircle,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Freelancer Workspace
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back! Turn vague client messages into traceable briefs.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Paste any informal WhatsApp, chat, or email request. BriefReady keeps the original
              text unchanged, highlights confirmed vs unclear wording, and prepares questions for
              your client before work starts.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Cards */}
      <section aria-label="Project statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">{stat.label}</span>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-slate-500">{stat.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Recent Projects */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Projects</h2>
            <p className="text-xs text-slate-500">
              Continue reviewing findings, updating briefs, or submitting client answers
            </p>
          </div>
          {projects.length > 0 && (
            <button
              type="button"
              onClick={onViewAllProjects}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All Projects
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <FileSearch className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">No projects yet</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Start your first project to analyse a client request and generate a confirmed brief.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Create First Project
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentProjects.map((project) => {
              const confirmedCount = (project.findings || []).filter(
                (f) => f.label === 'confirmed'
              ).length;
              const openCount = (project.findings || []).filter(
                (f) => f.label === 'unclear' || f.label === 'missing'
              ).length;

              return (
                <div
                  key={project.id}
                  className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id)}
                        className="truncate text-left text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {project.name}
                      </button>
                      <ProjectStatusBadge status={project.status} />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>{project.category}</span>
                      {project.clientName && <span>Client: {project.clientName}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Updated {formatDateShort(project.updatedAt || project.createdAt)}
                      </span>
                      {project.originalRequest ? (
                        <span>
                          <strong className="text-emerald-700">{confirmedCount}</strong> confirmed ·{' '}
                          <strong className="text-amber-700">{openCount}</strong> open
                        </span>
                      ) : (
                        <span className="text-slate-400">Awaiting request paste</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-indigo-300 hover:text-indigo-600"
                    >
                      Open Workspace
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
