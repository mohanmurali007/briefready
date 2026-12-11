import React, { useState } from 'react';
import { Briefcase, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/StatusBadge.jsx';

export function RoleSelectionPage({ onSelectRole }) {
  const [selectedRole, setSelectedRole] = useState(null);

  const handleChoose = (role) => {
    setSelectedRole(role);
    // Brief visual feedback for radio state before transitioning
    setTimeout(() => {
      onSelectRole(role);
    }, 140);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        {/* Top surface card matching Role Selection wireframe */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10">
          {/* Header bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-6">
            <BrandLogo onClick={() => setSelectedRole(null)} />
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Page 1: Role Selection
            </span>
          </div>

          {/* Hero prompt */}
          <div className="mt-8 text-center sm:mt-10">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Are you a freelancer or a user?
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
              Select how you would like to use the platform so we can tailor your experience.
            </p>
          </div>

          {/* Role Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {/* Freelancer Option */}
            <button
              type="button"
              onClick={() => handleChoose('freelancer')}
              aria-pressed={selectedRole === 'freelancer'}
              className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                selectedRole === 'freelancer'
                  ? 'border-indigo-600 bg-indigo-50/40 shadow-md ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                      selectedRole === 'freelancer'
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-300 group-hover:border-indigo-400'
                    }`}
                  >
                    {selectedRole === 'freelancer' && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                </div>

                <h2 className="mt-6 text-xl font-bold text-slate-900">I am a Freelancer</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Analyse messy client messages, build confirmed briefs, deliverables checklists,
                  and prioritised clarification questions.
                </p>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                Open Freelancer Workspace
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>

            {/* Client / User Option */}
            <button
              type="button"
              onClick={() => handleChoose('client')}
              aria-pressed={selectedRole === 'client'}
              className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                selectedRole === 'client'
                  ? 'border-indigo-600 bg-indigo-50/40 shadow-md ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                    <Users className="h-6 w-6" />
                  </div>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                      selectedRole === 'client'
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-300 group-hover:border-indigo-400'
                    }`}
                  >
                    {selectedRole === 'client' && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                </div>

                <h2 className="mt-6 text-xl font-bold text-slate-900">I am a Client/User</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Describe your project idea with simple guided questions—no technical vocabulary
                  needed, and &ldquo;I&apos;m not sure yet&rdquo; is always fine.
                </p>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                Start Guided Idea Intake
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          </div>

          {/* Trust footer note */}
          <div className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              Original requests stay unchanged and every finding links back to exact client wording.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
