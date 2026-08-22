import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Brain,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  BookOpen,
  Send,
  Loader2,
  Share2,
  RefreshCw
} from 'lucide-react';
import { AIChatResponse, StudentExperience } from '../types';

interface AskCampusLoreProps {
  initialQuery?: string;
  onAsk: (query: string) => Promise<AIChatResponse>;
  allExperiences: StudentExperience[];
}

export const AskCampusLore: React.FC<AskCampusLoreProps> = ({
  initialQuery = '',
  onAsk,
  allExperiences,
}) => {
  const [query, setQuery] = useState<string>(initialQuery);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AIChatResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleQueries = [
    'What should I know before taking DBMS?',
    'What do seniors wish they knew before their first hackathon?',
    'What mistakes do students make in DSA?',
    'What do seniors recommend for off-campus internships?',
    'What mistakes happen in semester projects?',
    'How should I prepare for Java lab viva?',
  ];

  const handleSearch = async (targetQuery?: string) => {
    const q = (targetQuery !== undefined ? targetQuery : query).trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setQuery(q);

    try {
      const res = await onAsk(q);
      setResult(res);
    } catch (err: any) {
      console.error(err);
      setError('Failed to synthesize student experiences. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div id="ask-campuslore-container" className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
          <Brain className="h-3.5 w-3.5 text-indigo-600" />
          <span>AI Experience Synthesizer</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Ask CampusLore
        </h1>
        <p className="text-sm text-slate-600">
          Type any academic or campus question to synthesize real experiences, consensus patterns, and pitfall alerts.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="relative rounded-2xl border border-slate-300 bg-white p-2 shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-200 transition">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-slate-400 ml-3 shrink-0" />
          <input
            id="ask-lore-input"
            type="text"
            placeholder="e.g. What should I know before starting DBMS? or How to prepare for hackathons?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
            className="w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            id="submit-ask-btn"
            disabled={loading || !query.trim()}
            onClick={() => handleSearch()}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50 transition shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-indigo-200" />
                <span>Synthesize Lore</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Suggested Questions:
        </p>
        <div className="flex flex-wrap gap-2">
          {sampleQueries.map((sample, i) => (
            <button
              key={i}
              onClick={() => handleSearch(sample)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-950 transition shadow-2xs"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4 shadow-sm">
          <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <Brain className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Consulting Campus Institutional Memory</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Searching student experiences, extracting patterns, evaluating consensus metrics, and checking for conflicting reports...
            </p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => handleSearch()}
            className="font-bold underline ml-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* AI Synthesized Answer Card */}
      {result && !loading && (
        <div id="ai-answer-card" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-8">
          
          {/* Answer Top Bar with Evidence Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${result.evidenceCount > 0 ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'} text-xs font-bold`}>
                  {result.evidenceCount > 0 ? '✨' : 'ℹ️'}
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  {result.evidenceCount > 0 ? 'Synthesized Answer:' : 'Repository Status:'} <span className="text-indigo-700 italic">"{result.query}"</span>
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{result.sampleSizeText}</p>
            </div>

            {/* Evidence / Trust Score Badge */}
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                result.evidenceCount === 0
                  ? 'bg-slate-100 text-slate-700 border border-slate-300'
                  : result.confidenceLevel === 'Strong Student Consensus'
                  ? 'bg-green-100 text-green-900 border border-green-300'
                  : result.confidenceLevel === 'Moderate Evidence'
                  ? 'bg-indigo-50 text-indigo-900 border border-indigo-200'
                  : 'bg-slate-100 text-slate-800 border border-slate-300'
              }`}>
                {result.evidenceCount > 0 ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
                )}
                <span>{result.confidenceLevel}</span>
                <span className="font-mono font-normal text-[10px]">({result.evidenceCount} Reports)</span>
              </span>
            </div>
          </div>

          {/* 1. Short Answer */}
          <div className={`rounded-2xl ${result.evidenceCount > 0 ? 'bg-indigo-50/60 border border-indigo-200/80' : 'bg-slate-50 border border-slate-200'} p-5 space-y-2`}>
            <span className={`text-[11px] font-bold uppercase tracking-wider ${result.evidenceCount > 0 ? 'text-indigo-900' : 'text-slate-700'} flex items-center gap-1.5`}>
              <Sparkles className={`h-3.5 w-3.5 ${result.evidenceCount > 0 ? 'text-indigo-600' : 'text-slate-500'}`} />
              <span>{result.evidenceCount > 0 ? 'Synthesis Summary' : 'Information Status'}</span>
            </span>
            <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
              {result.shortAnswer}
            </p>
          </div>

          {/* 2. What Students Reported (Aggregated Insights) */}
          {result.aggregatedInsights && result.aggregatedInsights.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span>🧠</span>
                <span>{result.evidenceCount > 0 ? 'What Students Reported' : 'Repository Notes'}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.aggregatedInsights.map((insight, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 leading-relaxed font-medium">
                    {insight}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Common Advice vs Common Mistakes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Common Advice */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>{result.evidenceCount > 0 ? 'Common Advice from Seniors' : 'Recommended Next Steps'}</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-800">
                {result.commonAdvice.map((adv, idx) => (
                  <li key={idx} className="flex items-start gap-2 rounded-lg bg-white p-2.5 border border-emerald-100">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Common Mistakes */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-950 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <span>{result.evidenceCount > 0 ? 'Common Pitfalls to Avoid' : 'Common Misconceptions'}</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-800">
                {result.commonMistakes.map((mistake, idx) => (
                  <li key={idx} className="flex items-start gap-2 rounded-lg bg-white p-2.5 border border-rose-100">
                    <span className="text-rose-600 font-bold">✕</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4. Conflicting Experiences (If any) */}
          {result.conflictingExperiences && result.conflictingExperiences.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 space-y-2 border-dashed">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>Different / Conflicting Student Experiences</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {result.conflictingExperiences.map((conf, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {conf}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 5. Official Verification Disclaimer */}
          <div className="rounded-xl bg-slate-900 p-4 text-white flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white">Official Information Disclaimer</p>
              <p>{result.officialDisclaimer}</p>
            </div>
          </div>

          {/* Related Tags */}
          {result.relatedTopics && result.relatedTopics.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="font-semibold text-slate-500">Explore Related Lore:</span>
              {result.relatedTopics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => handleSearch(`What should I know about ${topic}?`)}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 font-medium hover:bg-indigo-50 hover:text-indigo-900 transition cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          )}

        </div>
      )}
    </div>
  );
};
