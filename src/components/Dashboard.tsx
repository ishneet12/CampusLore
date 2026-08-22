import React from 'react';
import {
  LayoutDashboard,
  BookmarkCheck,
  GraduationCap,
  Sparkles,
  Printer,
  Download,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Brain,
  ThumbsUp,
  CheckCircle2,
  FileEdit,
  Layers,
  Plus
} from 'lucide-react';
import { StudentExperience, HandoverReport, ConsensusPattern } from '../types';

interface DashboardProps {
  savedExperiences: StudentExperience[];
  savedHandovers: HandoverReport[];
  myContributions: StudentExperience[];
  totalExperiences: number;
  onRemoveSavedExp: (id: string) => void;
  onRemoveSavedHandover: (id: string) => void;
  onNavigate: (tab: string, query?: string) => void;
  consensusPatterns: ConsensusPattern[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  savedExperiences,
  savedHandovers,
  myContributions,
  totalExperiences,
  onRemoveSavedExp,
  onRemoveSavedHandover,
  onNavigate,
  consensusPatterns,
}) => {
  const totalHelpfulReceived = myContributions.reduce(
    (acc, curr) => acc + (curr.helpfulCount || 0),
    0
  );

  const totalUpvotesReceived = myContributions.reduce(
    (acc, curr) => acc + (curr.upvotes || 0),
    0
  );

  return (
    <div id="student-dashboard-container" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 mb-2">
            <LayoutDashboard className="h-3.5 w-3.5 text-indigo-600" />
            <span>Student Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            My CampusLore Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track your bookmarked senior experiences, personalized handover roadmaps, and submitted contributions.
          </p>
        </div>

        <button
          onClick={() => onNavigate('share')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-2xs transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Contribute New Lore</span>
        </button>
      </div>

      {/* Verified Real-Data Metric Cards (No fabricated metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Saved Experiences</span>
          <p className="text-2xl font-extrabold text-slate-900">{savedExperiences.length}</p>
          <p className="text-[11px] text-slate-500">Bookmarked student reports</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Saved Handovers</span>
          <p className="text-2xl font-extrabold text-indigo-600">{savedHandovers.length}</p>
          <p className="text-[11px] text-slate-500">Tailored semester blueprints</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">My Contributions</span>
          <p className="text-2xl font-extrabold text-slate-900">{myContributions.length}</p>
          <p className="text-[11px] text-slate-500">
            {myContributions.length > 0 ? `${totalHelpfulReceived} helpful votes received` : 'Share your insights to help juniors'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Total Knowledge Base</span>
          <p className="text-2xl font-extrabold text-slate-900">{totalExperiences}</p>
          <p className="text-[11px] text-slate-500">Verified peer contributions</p>
        </div>
      </div>

      {/* 1. MY CONTRIBUTIONS SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileEdit className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">My Submitted Lore ({myContributions.length})</h2>
          </div>
          <button
            onClick={() => onNavigate('share')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>+ Add Another Experience</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {myContributions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800">You haven't contributed any experiences yet.</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Help your campus peers by sharing honest advice, exam preparation strategies, and mistakes you made during your coursework.
            </p>
            <button
              onClick={() => onNavigate('share')}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition shadow-2xs"
            >
              Share Your First Experience
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myContributions.map((exp) => (
              <div
                key={exp.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                        {exp.subject}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {exp.category}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{exp.dateSubmitted}</span>
                  </div>

                  <p className="text-xs text-slate-800 line-clamp-3 leading-relaxed">
                    "{exp.content}"
                  </p>

                  <div className="rounded-lg bg-indigo-50/70 p-2.5 text-xs text-indigo-950 border border-indigo-100">
                    <strong>Your Advice:</strong> {exp.advice}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <ThumbsUp className="h-3.5 w-3.5 text-indigo-500" />
                      <span>{exp.upvotes || 0}</span>
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      <span>{exp.helpfulCount || 0} found helpful</span>
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {exp.isAnonymous ? 'Posted Anonymously' : `By ${exp.authorName || 'You'}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. SAVED HANDOVERS SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Saved Academic Handovers ({savedHandovers.length})</h2>
          </div>
          <button
            onClick={() => onNavigate('handover')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>+ Generate New Handover</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {savedHandovers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
            <p className="text-xs text-slate-600 font-medium">No saved handovers yet.</p>
            <button
              onClick={() => onNavigate('handover')}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
            >
              Generate Your First Handover
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedHandovers.map((handover) => (
              <div
                key={handover.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 text-white font-bold text-[11px]">
                      {handover.course} (Sem {handover.semester})
                    </span>
                    <span className="font-mono text-[11px]">{handover.dateGenerated}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    Handover for {handover.subjectInsights.map(s => s.subject).join(', ')}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {handover.situation}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => onNavigate('handover')}
                    className="text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Open Handover Blueprint →
                  </button>

                  <button
                    onClick={() => onRemoveSavedHandover(handover.id)}
                    title="Remove from saved"
                    className="text-slate-400 hover:text-rose-600 p-1 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. SAVED STUDENT LORE BOOKMARKS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Bookmarked Senior Experiences ({savedExperiences.length})</h2>
          </div>
          <button
            onClick={() => onNavigate('explore')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Explore More Lore</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {savedExperiences.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
            <p className="text-xs text-slate-600 font-medium">No bookmarked student reports yet.</p>
            <p className="text-[11px] text-slate-500">
              Click the bookmark icon on any card in the Explore Lore section to save it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedExperiences.map((exp) => (
              <div
                key={exp.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                      {exp.subject}
                    </span>
                    <button
                      onClick={() => onRemoveSavedExp(exp.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 transition"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-800 line-clamp-3 leading-relaxed">
                    "{exp.content}"
                  </p>

                  <div className="mt-2 rounded-lg bg-indigo-50/70 border border-indigo-100 p-2 text-xs text-indigo-950">
                    <strong>Advice:</strong> {exp.advice}
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100">
                  <span>{exp.authorCourse} (Sem {exp.authorSemester})</span>
                  <button
                    onClick={() => onNavigate('ask', `Tell me more about ${exp.subject}`)}
                    className="font-semibold text-indigo-700 hover:underline"
                  >
                    Ask AI →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
