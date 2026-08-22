import React from 'react';
import { ShieldAlert, BookOpen, Users, CheckCircle2, AlertTriangle, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const OfficialVsLoreModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div id="official-lore-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div id="official-lore-modal-card" className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/10">
        <button
          id="close-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Understanding Institutional Knowledge</h3>
            <p className="text-sm text-slate-500">Official College Policy vs. Student Experience</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          {/* Official Information */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4.5">
            <div className="flex items-center gap-2 mb-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">🏛️</span>
              <h4 className="font-semibold text-blue-950 text-sm">Official Information</h4>
            </div>
            <p className="text-xs text-blue-800 mb-3">Binding rules and authoritative standards published by college administration & departments:</p>
            <ul className="space-y-1.5 text-xs text-blue-900">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>College Notices & LMS:</strong> Official announcements and circulars</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Syllabus & Schemes:</strong> Formal course curriculum and prerequisites</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Examination Rules:</strong> Grading criteria and attendance mandates</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Department Requirements:</strong> Official deadlines & project guidelines</span>
              </li>
            </ul>
            <div className="mt-3 rounded-md bg-blue-100/70 px-2.5 py-1.5 text-[11px] font-bold text-blue-900">
              Priority: Always supersedes student opinions & informal lore.
            </div>
          </div>

          {/* Student Experience / CampusLore */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4.5">
            <div className="flex items-center gap-2 mb-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-white text-xs font-bold">👥</span>
              <h4 className="font-semibold text-amber-950 text-sm">Student Lore</h4>
            </div>
            <p className="text-xs text-amber-800 mb-3">Practical qualitative wisdom passed down from previous student batches:</p>
            <ul className="space-y-1.5 text-xs text-amber-900">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Senior Experiences:</strong> Retrospective accounts of coursework & labs</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Peer Recommendations:</strong> Effective playlists, books & study habits</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Informal Advice:</strong> Pitfalls to avoid and time management tips</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Student Observations:</strong> Practical difficulty insights</span>
              </li>
            </ul>
            <div className="mt-3 rounded-md bg-amber-100/80 px-2.5 py-1.5 text-[11px] font-bold text-amber-950">
              Peer Guidance: Informational wisdom to guide your study strategy.
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900 p-4 text-white">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white">Conflict Resolution & Trust Rule</p>
              <p>
                Official information always takes priority. If Student Lore ever appears to conflict with official guidelines, syllabus, or deadlines: <strong>Verify the current official college/LMS notice.</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            id="got-it-modal-btn"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
