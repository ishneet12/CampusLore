import React from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldAlert,
  GraduationCap,
  Users,
  Brain,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Search,
  Zap,
  TrendingUp,
  BookmarkPlus,
  HelpCircle,
  Clock,
  Layers,
  Award
} from 'lucide-react';
import { ConsensusPattern } from '../types';

interface LandingPageProps {
  onNavigate: (tab: string, queryOrSubject?: string) => void;
  consensusPatterns: ConsensusPattern[];
  totalExperiencesCount: number;
  onOpenOfficialGuide: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  consensusPatterns,
  totalExperiencesCount,
  onOpenOfficialGuide,
}) => {
  return (
    <div id="landing-page-container" className="space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-14 md:pt-18 md:pb-20 border-b border-slate-200 bg-gradient-to-b from-[#F8FAFC] via-white to-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>AI-Powered Institutional Memory for Universities</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Don't Learn Everything <br />
                <span className="text-indigo-600">
                  the Hard Way.
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                CampusLore preserves what students learn through real experience and passes that tacit knowledge to the next batch — turning scattered senior wisdom into structured, consensus-backed handovers.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  id="hero-explore-cta"
                  onClick={() => onNavigate('explore')}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition hover:translate-y-[-1px]"
                >
                  <span>Explore CampusLore</span>
                  <ArrowRight className="h-4 w-4 text-indigo-200" />
                </button>

                <button
                  id="hero-share-cta"
                  onClick={() => onNavigate('share')}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 transition"
                >
                  <Users className="h-4 w-4 text-slate-500" />
                  <span>Share Your Experience</span>
                </button>

                <button
                  id="hero-handover-cta"
                  onClick={() => onNavigate('handover')}
                  className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-900 hover:bg-indigo-100 transition"
                >
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  <span>Generate My Handover</span>
                </button>
              </div>

              {/* Hackathon Interactive Quick Demo Launchers */}
              <div className="pt-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2.5">
                  ⚡ Try Instant Demo Scenarios:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    id="demo-dbms-btn"
                    onClick={() => onNavigate('ask', 'What should I know before taking DBMS?')}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 transition flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>🎯 DBMS Preparation & Pitfalls</span>
                    <span className="text-[10px] rounded bg-indigo-50 px-1 py-0.5 text-indigo-700 font-mono">17/20</span>
                  </button>

                  <button
                    id="demo-hackathon-btn"
                    onClick={() => onNavigate('ask', 'What do seniors wish they knew before their first hackathon?')}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 transition flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>🚀 Hackathon MVP & Regrets</span>
                    <span className="text-[10px] rounded bg-indigo-50 px-1 py-0.5 text-indigo-700 font-mono">14 Reports</span>
                  </button>

                  <button
                    id="demo-dsa-btn"
                    onClick={() => onNavigate('ask', 'What mistakes do students make in DSA?')}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 transition flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>💡 DSA Patterns vs Memorization</span>
                    <span className="text-[10px] rounded bg-indigo-50 px-1 py-0.5 text-indigo-700 font-mono">91% Consensus</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold">
                      🧠
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">Campus Consensus Snapshot</h3>
                      <p className="text-[10px] text-slate-500">Live AI aggregation across {totalExperiencesCount} verified student reports</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                    High Confidence
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
                      <span className="flex items-center gap-1 text-slate-900 font-bold">
                        <span>DBMS</span>
                        <span className="text-slate-400 font-normal">|</span>
                        <span className="text-slate-600 font-medium">Practice SQL Early</span>
                      </span>
                      <span className="text-indigo-600 font-bold">17 / 20 Reports</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      "Slide reading alone leads to failing lab practicals; practice queries directly on live MySQL workbench from week 1."
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-indigo-600 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
                      <span className="flex items-center gap-1 text-slate-900 font-bold">
                        <span>DSA</span>
                        <span className="text-slate-400 font-normal">|</span>
                        <span className="text-slate-600 font-medium">Learn 14 Core Patterns</span>
                      </span>
                      <span className="text-emerald-700 font-bold">91% Consensus</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      "Blindly memorizing LeetCode solutions fails on unfamiliar exam questions. Trace pointer diagrams on paper."
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: '91%' }}></div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 border-dashed">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-1">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span>Conflict Detected & Handled</span>
                    </div>
                    <p className="text-[11px] text-amber-950">
                      Project deadlines and Python lab rules varied by batch. CampusLore alerts you to <strong>always verify current official notices</strong>.
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Evidence-grounded</span>
                  </span>
                  <span>Updated with each batch</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. THE CORE PROBLEM COMPARISON */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">The Problem</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Every campus has knowledge that isn't written down.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            When seniors graduate, their hard-won practical wisdom disappears from WhatsApp groups and chats.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Official Information Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <span className="text-xl">🏛️</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Official College Information</h3>
                <p className="text-xs text-slate-500">What the college publishes formally</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Official portals, course syllabus PDFs, and departmental notice boards tell students:
            </p>

            <ul className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                <span><strong>What they need to study:</strong> Formal syllabus module topics</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                <span><strong>When exams happen:</strong> Academic calendars and date sheets</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                <span><strong>What assignments are due:</strong> Formal submission portals</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                <span><strong>What rules exist:</strong> Attendance minimums & credit policies</span>
              </li>
            </ul>

            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-[11px] text-blue-900">
              ℹ️ Crucial and binding, but lacks practical execution advice.
            </div>
          </div>

          {/* What Students Still Need to Know (CampusLore) */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/30 p-6 md:p-8 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">
                <span className="text-xl">👥</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">What Students Still Need to Know</h3>
                <p className="text-xs text-indigo-700 font-semibold">What previous students learned the hard way</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              CampusLore preserves and aggregates the unwritten practical wisdom:
            </p>

            <ul className="space-y-2.5 text-xs text-slate-800">
              <li className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-indigo-100 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <span><strong>What should I prepare first?</strong> (e.g. revise SQL joins before DBMS)</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-indigo-100 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <span><strong>What mistakes should I avoid?</strong> (e.g. starting projects late, PPT reliance)</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-indigo-100 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <span><strong>Which topics were actually difficult?</strong> (e.g. Normalization & B+ Trees)</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-indigo-100 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <span><strong>Which resources genuinely helped?</strong> (curated playlists, cheat sheets)</span>
              </li>
            </ul>

            <div className="rounded-lg bg-indigo-100/70 border border-indigo-200 p-3 text-[11px] text-indigo-950 font-medium">
              💡 CampusLore captures this so every incoming batch starts ahead.
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS (4-STEP VISUAL PIPELINE) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-8 sm:p-12 text-white shadow-xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">The Intelligence Engine</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              How CampusLore Transforms Student Experience
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              From natural unstructured stories to personalized academic handovers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5 space-y-3 relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white font-bold text-sm">
                1
              </div>
              <h3 className="text-base font-bold text-white">Students Share</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Students and seniors contribute their authentic experiences, what went well, what failed, and what they wish they knew earlier.
              </p>
              <div className="rounded-lg bg-slate-900/80 p-2.5 text-[11px] text-slate-400 font-mono">
                "I took DBMS last sem and struggled with BCNF..."
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5 space-y-3 relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white font-bold text-sm">
                2
              </div>
              <h3 className="text-base font-bold text-white">AI Extracts</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                CampusLore AI processes freeform text into structured insight primitives: Difficulty, Core Challenge, Preparation, Mistake, and Advice.
              </p>
              <div className="rounded-lg bg-slate-900/80 p-2.5 text-[11px] text-blue-300 font-mono">
                Challenge: Normalization<br/>
                Mistake: Late Project Start
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5 space-y-3 relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm">
                3
              </div>
              <h3 className="text-base font-bold text-white">Finds Patterns</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The Consensus Engine quantifies agreement (e.g. 17/20), detects conflicting experiences, and calculates evidence trust indicators.
              </p>
              <div className="rounded-lg bg-slate-900/80 p-2.5 text-[11px] text-emerald-300 font-mono">
                17/20 Consensus on SQL<br/>
                ⚠️ Deadline variance alert
              </div>
            </div>

            {/* Step 4 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5 space-y-3 relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-400 text-slate-950 font-bold text-sm">
                4
              </div>
              <h3 className="text-base font-bold text-white">Next Batch Benefits</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Incoming students generate a personalized Handover for their specific course, semester, and subjects with actionable roadmaps.
              </p>
              <div className="rounded-lg bg-slate-900/80 p-2.5 text-[11px] text-purple-300 font-mono">
                Bespoke MCA Sem 2 Guide<br/>
                Exportable PDF Roadmap
              </div>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="mt-10 rounded-xl border border-slate-700 bg-slate-800/90 p-4 text-center">
            <p className="text-xs sm:text-sm text-slate-200 font-medium">
              <span className="text-indigo-400 font-bold">Student Experiences</span> → <span className="text-blue-400 font-bold">AI Extraction</span> → <span className="text-emerald-400 font-bold">Collective Knowledge</span> → <span className="text-indigo-300 font-bold">Consensus & Conflict Detection</span> → <span className="text-purple-400 font-bold">Personalized Handover</span>
            </p>
          </div>
        </div>
      </section>

      {/* 4. FEATURED CONSENSUS HIGHLIGHTS & LIVE STATS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Featured Student Consensus Patterns</h2>
            <p className="text-xs text-slate-500">Mathematical consensus across verified senior submissions</p>
          </div>
          <button
            onClick={() => onNavigate('explore')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            <span>View All Knowledge Bases</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {consensusPatterns.slice(0, 3).map((pattern) => (
            <div
              key={pattern.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    {pattern.subject}
                  </span>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                    {pattern.supportCount}/{pattern.totalReports} Students ({pattern.percentage}%)
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-2 leading-snug">
                  {pattern.insight}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {pattern.explanation}
                </p>

                {pattern.supportingQuotes.length > 0 && (
                  <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600 italic border-l-2 border-indigo-500">
                    {pattern.supportingQuotes[0]}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold text-emerald-700">{pattern.confidenceLevel}</span>
                <button
                  onClick={() => onNavigate('ask', `What should I know before starting ${pattern.subject}?`)}
                  className="font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  Ask AI about this →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CALL TO ACTION FOOTER BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-indigo-100/40 to-slate-50 p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Ready to receive your personalized Campus Handover?
          </h2>
          <p className="max-w-xl mx-auto text-sm text-slate-600 leading-relaxed">
            Select your course, year, and enrolled subjects. In seconds, CampusLore generates a curated, battle-tested survival roadmap from previous batches.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onNavigate('handover')}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              Generate My Handover Now
            </button>
            <button
              onClick={() => onNavigate('share')}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              Contribute Your Experience
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
