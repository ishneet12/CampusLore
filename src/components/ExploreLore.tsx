import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  ThumbsUp,
  Heart,
  Bookmark,
  BookmarkCheck,
  AlertTriangle,
  Brain,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Flag,
  Share2,
  Sparkles,
  ChevronDown,
  Layers,
  BookOpen,
  Info,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { StudentExperience, ConsensusPattern, ConflictAlert, OfficialNotice, CategoryType } from '../types';
import {
  getLikedExperienceIds,
  saveLikedExperienceIds,
  getHelpfulExperienceIds,
  saveHelpfulExperienceIds,
  getReportedExperienceIds,
  saveReportedExperienceIds,
} from '../utils/session';

interface ExploreLoreProps {
  experiences: StudentExperience[];
  consensusPatterns: ConsensusPattern[];
  conflictAlerts: ConflictAlert[];
  officialNotices: OfficialNotice[];
  onVote: (id: string, type: 'upvote' | 'helpful', action: 'add' | 'remove') => void;
  savedExperienceIds: string[];
  onToggleSave: (id: string) => void;
  onAskAboutSubject: (subject: string) => void;
}

export const ExploreLore: React.FC<ExploreLoreProps> = ({
  experiences,
  consensusPatterns,
  conflictAlerts,
  officialNotices,
  onVote,
  savedExperienceIds,
  onToggleSave,
  onAskAboutSubject,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCourse, setSelectedCourse] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'upvotes' | 'helpful'>('newest');
  const [showOfficialNotices, setShowOfficialNotices] = useState<boolean>(true);
  
  // Local session interaction states
  const [likedIds, setLikedIds] = useState<string[]>(() => getLikedExperienceIds());
  const [helpfulIds, setHelpfulIds] = useState<string[]>(() => getHelpfulExperienceIds());
  const [reportedIds, setReportedIds] = useState<string[]>(() => getReportedExperienceIds());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Available subjects from experiences
  const subjects = useMemo(() => {
    const set = new Set<string>();
    experiences.forEach(e => {
      if (e.subject) set.add(e.subject);
    });
    return ['All', ...Array.from(set).sort()];
  }, [experiences]);

  // Categories list
  const categories: string[] = [
    'All',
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

  // Courses list
  const courses: string[] = [
    'All',
    'MCA',
    'B.Tech CSE',
    'B.Tech IT',
    'BCA',
    'M.Tech',
  ];

  // Filtered experiences
  const filteredExperiences = useMemo(() => {
    return experiences.filter(exp => {
      const matchSubject =
        selectedSubject === 'All' ||
        exp.subject.toLowerCase() === selectedSubject.toLowerCase();

      const matchCategory =
        selectedCategory === 'All' ||
        exp.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchCourse =
        selectedCourse === 'All' ||
        exp.authorCourse.toLowerCase().includes(selectedCourse.toLowerCase()) ||
        selectedCourse.toLowerCase().includes(exp.authorCourse.toLowerCase());

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        exp.subject.toLowerCase().includes(q) ||
        exp.content.toLowerCase().includes(q) ||
        exp.advice.toLowerCase().includes(q) ||
        exp.extractedInsights?.commonChallenge?.toLowerCase().includes(q) ||
        exp.extractedInsights?.commonMistake?.toLowerCase().includes(q) ||
        exp.extractedInsights?.recommendedPrep?.toLowerCase().includes(q) ||
        exp.authorCourse.toLowerCase().includes(q) ||
        (exp.authorName && exp.authorName.toLowerCase().includes(q));

      return matchSubject && matchCategory && matchCourse && matchSearch;
    }).sort((a, b) => {
      if (sortBy === 'upvotes') return (b.upvotes || 0) - (a.upvotes || 0);
      if (sortBy === 'helpful') return (b.helpfulCount || 0) - (a.helpfulCount || 0);
      return new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime();
    });
  }, [experiences, selectedSubject, selectedCategory, selectedCourse, searchQuery, sortBy]);

  // Matching Consensus Pattern for subject
  const currentConsensus = useMemo(() => {
    if (selectedSubject === 'All') return null;
    return consensusPatterns.find(p => p.subject.toLowerCase() === selectedSubject.toLowerCase());
  }, [selectedSubject, consensusPatterns]);

  // Matching Conflict Alert for subject
  const currentConflict = useMemo(() => {
    if (selectedSubject === 'All') return null;
    return conflictAlerts.find(c => c.subject.toLowerCase() === selectedSubject.toLowerCase());
  }, [selectedSubject, conflictAlerts]);

  // Relevant official notices
  const currentOfficialNotices = useMemo(() => {
    if (selectedSubject === 'All') return officialNotices;
    return officialNotices.filter(n => !n.subject || n.subject.toLowerCase() === selectedSubject.toLowerCase());
  }, [selectedSubject, officialNotices]);

  // Upvote / Like toggle handler (10 -> 11 -> 10)
  const handleLikeToggle = (id: string) => {
    const isCurrentlyLiked = likedIds.includes(id);
    const nextLiked = isCurrentlyLiked
      ? likedIds.filter(item => item !== id)
      : [...likedIds, id];

    setLikedIds(nextLiked);
    saveLikedExperienceIds(nextLiked);
    onVote(id, 'upvote', isCurrentlyLiked ? 'remove' : 'add');
  };

  // Helpful toggle handler (prevents multi-increment, 5 -> 6 -> 5)
  const handleHelpfulToggle = (id: string) => {
    const isCurrentlyHelpful = helpfulIds.includes(id);
    const nextHelpful = isCurrentlyHelpful
      ? helpfulIds.filter(item => item !== id)
      : [...helpfulIds, id];

    setHelpfulIds(nextHelpful);
    saveHelpfulExperienceIds(nextHelpful);
    onVote(id, 'helpful', isCurrentlyHelpful ? 'remove' : 'add');
  };

  // Report toggle handler
  const handleReportToggle = (id: string) => {
    const isReported = reportedIds.includes(id);
    const nextReported = isReported
      ? reportedIds.filter(item => item !== id)
      : [...reportedIds, id];

    setReportedIds(nextReported);
    saveReportedExperienceIds(nextReported);

    if (!isReported) {
      alert('Thank you. This submission has been flagged for academic quality verification.');
    }
  };

  const handleShare = (id: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(`${window.location.origin}/#exp-${id}`);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetFilters = () => {
    setSelectedSubject('All');
    setSelectedCategory('All');
    setSelectedCourse('All');
    setSearchQuery('');
    setSortBy('newest');
  };

  return (
    <div id="explore-lore-container" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Campus Knowledge Base
            </h1>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
              {filteredExperiences.length} Report{filteredExperiences.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Browse aggregated senior experiences, verified consensus patterns, and conflict alerts.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="explore-search-input"
            type="text"
            placeholder="Search topics, mistakes, advice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Subject Filter Pills */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Filter By Subject / Area:</span>
          {selectedSubject !== 'All' && (
            <button
              onClick={() => setSelectedSubject('All')}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Reset to All Subjects
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {subjects.map((subj) => {
            const isSelected = selectedSubject === subj;
            const count = subj === 'All'
              ? experiences.length
              : experiences.filter(e => e.subject.toLowerCase() === subj.toLowerCase()).length;

            return (
              <button
                key={subj}
                id={`filter-subj-${subj}`}
                onClick={() => setSelectedSubject(subj)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{subj}</span>
                <span className={`rounded px-1.5 py-0.2 text-[10px] font-mono ${
                  isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Category, Course & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Category */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600">Category:</span>
            <select
              id="category-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Course Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600">Course:</span>
            <select
              id="course-filter-select"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {courses.map(crs => (
                <option key={crs} value={crs}>{crs}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Sort By:</span>
            <select
              id="sort-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="newest">Newest First</option>
              <option value="helpful">Most Helpful</option>
              <option value="upvotes">Highest Upvoted</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pl-2 border-l border-slate-200">
            <input
              type="checkbox"
              checked={showOfficialNotices}
              onChange={(e) => setShowOfficialNotices(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
            />
            <span>Show Official Notices</span>
          </label>
        </div>
      </div>

      {/* SUBJECT INTELLIGENCE BANNER (CONSENSUS & CONFLICT) */}
      {selectedSubject !== 'All' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Consensus Highlight */}
            {currentConsensus ? (
              <div className="md:col-span-7 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-bold">
                      🧠
                    </span>
                    <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                      Student Consensus ({selectedSubject})
                    </h3>
                  </div>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                    {currentConsensus.supportCount} of {currentConsensus.totalReports} Students ({currentConsensus.percentage}%)
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900 mb-2">
                  {currentConsensus.insight}
                </p>

                <p className="text-xs text-slate-700 leading-relaxed mb-3">
                  {currentConsensus.explanation}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-indigo-200/60 text-[11px]">
                  <span className="font-semibold text-emerald-800">
                    ✓ Confidence: {currentConsensus.confidenceLevel}
                  </span>
                  <button
                    onClick={() => onAskAboutSubject(selectedSubject)}
                    className="font-bold text-indigo-700 hover:underline flex items-center gap-1"
                  >
                    <span>Synthesize {selectedSubject} Lore with AI</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase">
                    Topic Overview: {selectedSubject}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {filteredExperiences.length} student submissions collected
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  Student experiences for {selectedSubject} are actively aggregated. Select specific experiences below or ask AI to synthesize.
                </p>
              </div>
            )}

            {/* Conflict Alert Banner */}
            {currentConflict ? (
              <div className="md:col-span-5 rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-900 mb-1.5">
                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                    <span>Conflicting Experiences Detected</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    {currentConflict.issue}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-2">
                    {currentConflict.possibleExplanation}
                  </p>
                </div>

                <div className="rounded-lg bg-white/90 border border-rose-200 p-2.5 text-[11px] text-rose-950">
                  <strong>⚠️ Official Rule:</strong> {currentConflict.officialAdvice}
                </div>
              </div>
            ) : (
              <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 flex flex-col justify-center text-center">
                <ShieldCheck className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                <p className="text-xs font-bold text-slate-800">Unified Student Experiences</p>
                <p className="text-[11px] text-slate-500 mt-0.5">No conflicting deadlines or divergent requirements reported for this topic.</p>
              </div>
            )}

          </div>
        </div>
      )}

      {/* OFFICIAL NOTICES STRIP */}
      {showOfficialNotices && currentOfficialNotices.length > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-600 text-white text-[10px] font-bold">🏛️</span>
              <h3 className="text-xs font-bold text-blue-950 uppercase tracking-wide">
                Current Official College Notices ({currentOfficialNotices.length})
              </h3>
            </div>
            <span className="text-[11px] text-blue-700 font-medium">Authoritative Policy</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentOfficialNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-blue-200/80 bg-white p-3 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-blue-800">{notice.department}</span>
                  <span className="flex items-center gap-1 font-mono text-[10px]">
                    <Calendar className="h-3 w-3" />
                    {notice.lastUpdated}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{notice.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{notice.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT EXPERIENCES GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Student Lore Entries</h2>
            <span className="text-xs text-slate-500">({filteredExperiences.length} available)</span>
          </div>
        </div>

        {filteredExperiences.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <Info className="h-8 w-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No student experiences found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No reports match your selected filters. Try broadening your subject, course, or category criteria.
            </p>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredExperiences.map((exp) => {
              const isSaved = savedExperienceIds.includes(exp.id);
              const isLiked = likedIds.includes(exp.id);
              const isHelpful = helpfulIds.includes(exp.id);
              const isReported = reportedIds.includes(exp.id);

              const difficultyColor =
                exp.extractedInsights?.difficulty === 'High'
                  ? 'bg-rose-100 text-rose-800'
                  : exp.extractedInsights?.difficulty === 'Medium'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800';

              return (
                <div
                  key={exp.id}
                  id={`exp-${exp.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 hover:shadow-md transition flex flex-col justify-between space-y-4"
                >
                  {/* Header metadata */}
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                          {exp.subject}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {exp.category}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${difficultyColor}`}>
                          {exp.extractedInsights?.difficulty || 'Medium'} Difficulty
                        </span>
                      </div>

                      {/* Save & Share actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleShare(exp.id)}
                          title="Copy Link"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition relative"
                        >
                          <Share2 className="h-4 w-4" />
                          {copiedId === exp.id && (
                            <span className="absolute -top-7 -left-3 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded shadow whitespace-nowrap">
                              Copied!
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => onToggleSave(exp.id)}
                          title={isSaved ? 'Remove from Saved' : 'Save to My Dashboard'}
                          className={`rounded-lg p-1.5 transition ${
                            isSaved
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck className="h-4 w-4 text-indigo-600" /> : <Bookmark className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Author badge */}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {exp.isAnonymous ? (
                          <span className="italic font-medium text-slate-600">
                            Reported by a student from {exp.authorCourse}, Semester {exp.authorSemester}
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-800">
                            {exp.authorName} ({exp.authorCourse} Year {exp.authorYear})
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-[10px]">{exp.dateSubmitted}</span>
                    </div>

                    {/* Natural experience narrative */}
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-normal">
                      "{exp.content}"
                    </p>

                    {/* AI Structured Extraction Box */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                        <span>AI Extracted Wisdom</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="rounded-lg bg-white p-2 border border-slate-100">
                          <span className="font-bold text-rose-700 block text-[11px]">⚠️ Common Challenge:</span>
                          <span className="text-slate-700">{exp.extractedInsights?.commonChallenge || 'Adapting to exam depth'}</span>
                        </div>
                        <div className="rounded-lg bg-white p-2 border border-slate-100">
                          <span className="font-bold text-amber-800 block text-[11px]">🚨 Common Mistake:</span>
                          <span className="text-slate-700">{exp.extractedInsights?.commonMistake || 'Starting preparation late'}</span>
                        </div>
                      </div>

                      <div className="rounded-lg bg-indigo-50/50 p-2.5 border border-indigo-100">
                        <span className="font-bold text-indigo-950 block text-[11px]">💡 Recommended Advice:</span>
                        <span className="text-slate-800 font-medium">{exp.advice}</span>
                      </div>

                      {exp.wishKnewEarlier && (
                        <div className="text-[11px] text-slate-600 italic">
                          <strong className="text-slate-700 font-semibold not-italic">Wish I knew earlier:</strong> "{exp.wishKnewEarlier}"
                        </div>
                      )}
                    </div>

                    {/* Resources */}
                    {exp.extractedInsights?.usefulResources && exp.extractedInsights.usefulResources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                        <span className="font-semibold text-slate-500">Resources:</span>
                        {exp.extractedInsights.usefulResources.map((res, i) => (
                          <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 font-medium">
                            {res}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Voting */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {/* Like / Upvote Button with toggle */}
                      <button
                        id={`vote-upvote-${exp.id}`}
                        onClick={() => handleLikeToggle(exp.id)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition font-semibold ${
                          isLiked
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 shadow-2xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                        title={isLiked ? 'Unlike' : 'Like'}
                      >
                        <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? 'text-indigo-600 fill-indigo-100' : 'text-slate-500'}`} />
                        <span>{exp.upvotes ?? 0}</span>
                      </button>

                      {/* Helpful Button with toggle */}
                      <button
                        id={`vote-helpful-${exp.id}`}
                        onClick={() => handleHelpfulToggle(exp.id)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition font-medium ${
                          isHelpful
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 shadow-2xs font-semibold'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                        title={isHelpful ? 'Marked as helpful (click to remove)' : 'Mark as helpful'}
                      >
                        <CheckCircle2 className={`h-3.5 w-3.5 ${isHelpful ? 'text-emerald-600 fill-emerald-100' : 'text-slate-500'}`} />
                        <span>Helpful ({exp.helpfulCount ?? 0})</span>
                      </button>
                    </div>

                    {/* Report / Unreport Button with toggle */}
                    <button
                      onClick={() => handleReportToggle(exp.id)}
                      className={`text-[11px] transition flex items-center gap-1 ${
                        isReported
                          ? 'text-rose-600 font-semibold'
                          : 'text-slate-400 hover:text-rose-600'
                      }`}
                      title={isReported ? 'Flagged (click to undo)' : 'Report this submission'}
                    >
                      <Flag className={`h-3 w-3 ${isReported ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span>{isReported ? 'Reported' : 'Report'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
