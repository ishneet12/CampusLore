import React, { useState } from 'react';
import {
  PlusCircle,
  Sparkles,
  ShieldCheck,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Send,
  Loader2,
  BookOpen,
  UserCheck,
  UserX,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { StudentExperience, CategoryType, ExtractedInsight } from '../types';

interface ShareExperienceProps {
  onSubmit: (experience: Partial<StudentExperience>) => Promise<StudentExperience>;
  onLiveExtract: (content: string, subject: string, category: string, situation?: string) => Promise<ExtractedInsight>;
  onSuccess: (newExp: StudentExperience) => void;
}

export const ShareExperience: React.FC<ShareExperienceProps> = ({
  onSubmit,
  onLiveExtract,
  onSuccess,
}) => {
  const [authorName, setAuthorName] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true);
  const [authorCourse, setAuthorCourse] = useState<string>('MCA');
  const [authorYear, setAuthorYear] = useState<number>(2);
  const [authorSemester, setAuthorSemester] = useState<number>(2);
  const [category, setCategory] = useState<CategoryType>('Academics');
  const [subject, setSubject] = useState<string>('DBMS');
  const [situation, setSituation] = useState<string>('Coursework & lab exams in 2nd semester');
  const [content, setContent] = useState<string>('');
  const [whatWentWell, setWhatWentWell] = useState<string>('');
  const [whatWentWrong, setWhatWentWrong] = useState<string>('');
  const [wishKnewEarlier, setWishKnewEarlier] = useState<string>('');
  const [advice, setAdvice] = useState<string>('');
  const [resourcesInput, setResourcesInput] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [liveInsights, setLiveInsights] = useState<ExtractedInsight | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedExp, setSubmittedExp] = useState<StudentExperience | null>(null);

  const categories: CategoryType[] = [
    'Academics',
    'Courses',
    'Exams',
    'Projects',
    'Hackathons',
    'Internships',
    'Placements',
    'College Processes',
    'Campus Life',
    'Clubs',
  ];

  const handleRunLiveExtract = async () => {
    if (!content.trim() && !advice.trim()) {
      alert('Please enter your experience or advice first.');
      return;
    }
    setExtracting(true);
    try {
      const fullText = `${content} What went wrong: ${whatWentWrong}. Advice: ${advice}. Wish I knew: ${wishKnewEarlier}`;
      const insights = await onLiveExtract(fullText, subject, category, situation);
      setLiveInsights(insights);
    } catch (err) {
      console.error('Live extract error:', err);
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim() || !advice.trim()) {
      setError('Please fill in Subject, Your Experience, and Key Advice.');
      return;
    }

    setLoading(true);
    setError(null);

    const resourceLinks = resourcesInput
      .split(',')
      .map(r => r.trim())
      .filter(Boolean);

    try {
      const created = await onSubmit({
        authorName: isAnonymous ? undefined : authorName,
        isAnonymous,
        authorCourse,
        authorYear,
        authorSemester,
        category,
        subject,
        situation,
        content,
        whatWentWell,
        whatWentWrong,
        wishKnewEarlier,
        advice,
        resourceLinks,
      });

      setSubmittedExp(created);
      onSuccess(created);
    } catch (err: any) {
      console.error(err);
      setError('Failed to submit student experience. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submittedExp) {
    return (
      <div id="submission-success-card" className="mx-auto max-w-3xl px-4 py-12 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-950">
          Thank you for enriching Campus Institutional Memory!
        </h1>

        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Your report on <strong>{submittedExp.subject}</strong> has been structured by CampusLore AI and added to the collective knowledge base. Future students from your campus will benefit from your advice.
        </p>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold text-slate-900">{submittedExp.subject} ({submittedExp.category})</span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800 font-bold">AI Structured</span>
          </div>
          <p className="text-xs text-slate-700 italic">"{submittedExp.content}"</p>
          <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-950 font-medium">
            <strong>Key Advice recorded:</strong> {submittedExp.advice}
          </div>
        </div>

        <button
          onClick={() => {
            setSubmittedExp(null);
            setContent('');
            setWhatWentWell('');
            setWhatWentWrong('');
            setWishKnewEarlier('');
            setAdvice('');
            setResourcesInput('');
            setLiveInsights(null);
          }}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
        >
          Share Another Experience
        </button>
      </div>
    );
  }

  return (
    <div id="share-experience-container" className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-900 mb-2">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          <span>Pay It Forward</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          Share Your Campus Experience
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Tell future students what you struggled with, what worked, and what you wish you knew earlier.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Step 1: Academic Context */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <span>1️⃣</span>
            <span>Academic Context & Attribution</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Course
              </label>
              <input
                type="text"
                value={authorCourse}
                onChange={(e) => setAuthorCourse(e.target.value)}
                placeholder="e.g. MCA, B.Tech CSE"
                required
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Year
              </label>
              <select
                value={authorYear}
                onChange={(e) => setAuthorYear(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Semester
              </label>
              <select
                value={authorSemester}
                onChange={(e) => setAuthorSemester(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Subject & Situation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Subject / Topic / Event *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. DBMS, Hackathons, DSA, Semester Mini-Project"
                required
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Situation / Context
              </label>
              <input
                type="text"
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="e.g. 2nd sem lab exam, off-campus internship drive"
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Privacy & Attribution */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Attribution Preference:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAnonymous(true)}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isAnonymous ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <UserX className="h-3.5 w-3.5" />
                  <span>Stay Anonymous</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAnonymous(false)}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    !isAnonymous ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Show My Name</span>
                </button>
              </div>
            </div>

            {!isAnonymous ? (
              <input
                type="text"
                placeholder="Your Full Name (e.g. Priya Sharma)"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
              />
            ) : (
              <p className="text-[11px] text-slate-500 italic">
                Will be displayed as: "Reported by a student from {authorCourse || 'MCA'}, Semester {authorSemester}"
              </p>
            )}
          </div>
        </div>

        {/* Step 2: Natural Experience Narrative */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <span>2️⃣</span>
            <span>Your Experience & What Happened</span>
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Describe Your Experience in Natural Language *
            </label>
            <textarea
              id="experience-content-input"
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g. During DBMS in semester 2, I relied only on lecture slides and theory. When the lab practicals arrived, I couldn't write complex SQL joins or subqueries under time pressure. Normalization theory was also tricky until I practiced decomposition problems by hand..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:border-amber-500 focus:ring-1 focus:ring-amber-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                What went well? (Optional)
              </label>
              <textarea
                rows={2}
                value={whatWentWell}
                onChange={(e) => setWhatWentWell(e.target.value)}
                placeholder="e.g. Setting up MySQL locally and doing 5 queries a day helped me recover..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                What went wrong / what was hard? (Optional)
              </label>
              <textarea
                rows={2}
                value={whatWentWrong}
                onChange={(e) => setWhatWentWrong(e.target.value)}
                placeholder="e.g. Left normalization practice until 2 days before the midsem..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              What do you wish you knew earlier? (Optional)
            </label>
            <input
              type="text"
              value={wishKnewEarlier}
              onChange={(e) => setWishKnewEarlier(e.target.value)}
              placeholder="e.g. That viva examiners always ask for live EXPLAIN query plans, not just theory definitions."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Concrete Advice for Future Students *
            </label>
            <textarea
              id="experience-advice-input"
              rows={2}
              required
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              placeholder="e.g. Install MySQL on week 1, do LeetCode Database section, and practice writing BCNF functional dependencies step by step."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Useful Resources / Links (comma separated)
            </label>
            <input
              type="text"
              value={resourcesInput}
              onChange={(e) => setResourcesInput(e.target.value)}
              placeholder="e.g. Gate Smashers DBMS Playlist, SQLBolt, Stanford DB Course"
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Step 3: Live AI Extraction Preview */}
        <div className="rounded-3xl border border-amber-300 bg-amber-50/40 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-amber-400 text-xs font-bold">
                ✨
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Live AI Knowledge Extraction Preview</h3>
                <p className="text-[11px] text-slate-500">Preview how CampusLore AI structures your story into institutional memory</p>
              </div>
            </div>

            <button
              type="button"
              disabled={extracting || (!content && !advice)}
              onClick={handleRunLiveExtract}
              className="flex items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-100 px-3.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 disabled:opacity-50 transition"
            >
              {extracting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  <span>Preview AI Extraction</span>
                </>
              )}
            </button>
          </div>

          {liveInsights ? (
            <div className="rounded-2xl border border-amber-200 bg-white p-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="font-bold text-slate-500 text-[10px] uppercase block">Difficulty Rating</span>
                  <span className="font-semibold text-slate-900">{liveInsights.difficulty}</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="font-bold text-slate-500 text-[10px] uppercase block">Extracted Subject</span>
                  <span className="font-semibold text-slate-900">{liveInsights.subject}</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="font-bold text-slate-500 text-[10px] uppercase block">Category</span>
                  <span className="font-semibold text-slate-900">{liveInsights.category}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-lg bg-rose-50/70 p-2.5 border border-rose-100">
                  <span className="font-bold text-rose-900 text-[11px] block">Identified Challenge:</span>
                  <span className="text-slate-800">{liveInsights.commonChallenge}</span>
                </div>
                <div className="rounded-lg bg-amber-50/70 p-2.5 border border-amber-100">
                  <span className="font-bold text-amber-950 text-[11px] block">Identified Mistake:</span>
                  <span className="text-slate-800">{liveInsights.commonMistake}</span>
                </div>
              </div>

              <div className="rounded-lg bg-emerald-50/70 p-2.5 border border-emerald-100">
                <span className="font-bold text-emerald-950 text-[11px] block">Extracted Senior Advice:</span>
                <span className="text-slate-800">{liveInsights.recommendedPreparation}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">
              Click "Preview AI Extraction" to see how Gemini structures challenges, mistakes, and preparation advice in real time.
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            {error}
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex items-center justify-between pt-4">
          <span className="text-xs text-slate-500">
            🔒 By submitting, you agree to share factual, helpful student experience.
          </span>

          <button
            id="submit-experience-final-btn"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-8 py-3 text-sm font-bold text-white shadow-md hover:bg-slate-800 disabled:opacity-50 transition"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                <span>Recording Experience...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4 text-amber-400" />
                <span>Submit to CampusLore</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
