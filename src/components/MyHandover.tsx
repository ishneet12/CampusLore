import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Download,
  Printer,
  FileText,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  BookmarkCheck,
  RefreshCw,
  Plus,
  X,
  Trash2
} from 'lucide-react';
import { HandoverRequest, HandoverReport, DifficultyLevel } from '../types';

interface MyHandoverProps {
  onGenerate: (req: HandoverRequest) => Promise<HandoverReport>;
  savedHandovers: HandoverReport[];
  onSaveHandover: (report: HandoverReport) => void;
}

// Single source of truth for Course -> Year -> Semester mapping and Standard Subjects
interface CourseConfig {
  name: string;
  durationYears: number;
  semestersByYear: Record<number, number[]>;
  subjectsBySemester: Record<number, string[]>;
}

const ACADEMIC_CURRICULUM: Record<string, CourseConfig> = {
  'MCA': {
    name: 'MCA (Master of Computer Applications)',
    durationYears: 2,
    semestersByYear: {
      1: [1, 2],
      2: [3, 4],
    },
    subjectsBySemester: {
      1: ['DSA', 'DBMS', 'Discrete Mathematics', 'Computer Organization & Architecture', 'C Programming Lab'],
      2: ['Operating Systems', 'Java Programming', 'Computer Networks', 'Software Engineering', 'Web Technologies'],
      3: ['Cloud Computing', 'Machine Learning', 'Artificial Intelligence', 'Cyber Security', 'DevOps & Agile'],
      4: ['Major Industry Project', 'Full Stack Development', 'Distributed Systems', 'Research Methodology'],
    },
  },
  'B.Tech CSE': {
    name: 'B.Tech (Computer Science & Engineering)',
    durationYears: 4,
    semestersByYear: {
      1: [1, 2],
      2: [3, 4],
      3: [5, 6],
      4: [7, 8],
    },
    subjectsBySemester: {
      1: ['Engineering Mathematics I', 'Programming in C', 'Engineering Physics', 'Digital Electronics'],
      2: ['Engineering Mathematics II', 'DSA', 'OOP with C++', 'Environmental Science'],
      3: ['DBMS', 'Discrete Structures', 'Computer Organization', 'Java Programming'],
      4: ['Operating Systems', 'Theory of Computation', 'Computer Networks', 'Design and Analysis of Algorithms'],
      5: ['Software Engineering', 'Compiler Design', 'Web Technologies', 'Database Internals'],
      6: ['Cloud Computing', 'Machine Learning', 'Information Security', 'Mini-Project'],
      7: ['Artificial Intelligence', 'Big Data Analytics', 'Deep Learning', 'Distributed Systems'],
      8: ['Major Project', 'Industry Internship', 'DevOps', 'Blockchain'],
    },
  },
  'B.Tech IT': {
    name: 'B.Tech (Information Technology)',
    durationYears: 4,
    semestersByYear: {
      1: [1, 2],
      2: [3, 4],
      3: [5, 6],
      4: [7, 8],
    },
    subjectsBySemester: {
      1: ['Engineering Mathematics I', 'Programming in C', 'Engineering Chemistry', 'Basic Electrical'],
      2: ['Engineering Mathematics II', 'DSA', 'OOP with C++', 'IT Fundamentals'],
      3: ['DBMS', 'Computer Architecture', 'Data Communication', 'Web Technologies'],
      4: ['Operating Systems', 'Computer Networks', 'Design and Analysis of Algorithms', 'Java Programming'],
      5: ['Cloud Computing', 'Software Testing', 'Mobile Application Development', 'Information Security'],
      6: ['Machine Learning', 'DevOps', 'Data Mining & Warehousing', 'Mini-Project'],
      7: ['AI & Neural Networks', 'Cloud Security', 'Big Data', 'Enterprise Applications'],
      8: ['Major Project', 'Industry Internship', 'Cyber Forensics'],
    },
  },
  'BCA': {
    name: 'BCA (Bachelor of Computer Applications)',
    durationYears: 3,
    semestersByYear: {
      1: [1, 2],
      2: [3, 4],
      3: [5, 6],
    },
    subjectsBySemester: {
      1: ['Fundamentals of IT', 'Programming in C', 'Mathematical Foundation', 'Digital Principles'],
      2: ['DSA', 'OOP with C++', 'DBMS', 'Web Design Fundamentals'],
      3: ['Java Programming', 'Computer Networks', 'Operating Systems', 'Numerical Methods'],
      4: ['Python Programming', 'Software Engineering', 'PHP & MySQL', 'E-Commerce'],
      5: ['Cloud Computing', 'Web Technologies', 'Mobile App Development', 'Cyber Security'],
      6: ['Major Project', 'Machine Learning Basics', 'Information Systems'],
    },
  },
  'M.Tech': {
    name: 'M.Tech (Computer Science)',
    durationYears: 2,
    semestersByYear: {
      1: [1, 2],
      2: [3, 4],
    },
    subjectsBySemester: {
      1: ['Advanced Algorithms', 'Advanced Computer Architecture', 'Machine Learning', 'Research Methodology'],
      2: ['Distributed Computing', 'Deep Learning', 'Cloud & Edge Computing', 'Advanced Cyber Security'],
      3: ['Dissertation Phase 1', 'Specialized Elective', 'Research Seminar'],
      4: ['Dissertation Phase 2', 'Comprehensive Technical Viva'],
    },
  },
};

export const MyHandover: React.FC<MyHandoverProps> = ({
  onGenerate,
  savedHandovers,
  onSaveHandover,
}) => {
  const [course, setCourse] = useState<string>('MCA');
  const [year, setYear] = useState<number>(1);
  const [semester, setSemester] = useState<number>(1);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['DSA', 'DBMS', 'Discrete Mathematics']);
  const [customSubjectInput, setCustomSubjectInput] = useState<string>('');
  const [customSubjectError, setCustomSubjectError] = useState<string | null>(null);
  const [situation, setSituation] = useState<string>('First year student wanting to prepare well for labs and semester projects.');
  const [loading, setLoading] = useState<boolean>(false);
  const [currentReport, setCurrentReport] = useState<HandoverReport | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const courseConfig = ACADEMIC_CURRICULUM[course] || ACADEMIC_CURRICULUM['MCA'];

  // Valid years for selected course
  const validYears = useMemo(() => {
    return Array.from({ length: courseConfig.durationYears }, (_, i) => i + 1);
  }, [courseConfig]);

  // Valid semesters for current year and course
  const validSemesters = useMemo(() => {
    return courseConfig.semestersByYear[year] || [1, 2];
  }, [courseConfig, year]);

  // Standard subjects for currently selected semester
  const standardSubjects = useMemo(() => {
    return courseConfig.subjectsBySemester[semester] || ['DSA', 'DBMS', 'Java'];
  }, [courseConfig, semester]);

  // When course changes, sanitize year and semester, and update selected subjects
  const handleCourseChange = (newCourse: string) => {
    setCourse(newCourse);
    const newConfig = ACADEMIC_CURRICULUM[newCourse] || ACADEMIC_CURRICULUM['MCA'];
    const newYear = 1;
    const newSem = newConfig.semestersByYear[newYear]?.[0] || 1;
    setYear(newYear);
    setSemester(newSem);
    const newStandard = newConfig.subjectsBySemester[newSem] || [];
    setSelectedSubjects(newStandard.slice(0, 3));
    setFormError(null);
  };

  // When year changes, update valid semester and update selected subjects
  const handleYearChange = (newYear: number) => {
    setYear(newYear);
    const newSem = courseConfig.semestersByYear[newYear]?.[0] || 1;
    setSemester(newSem);
    const newStandard = courseConfig.subjectsBySemester[newSem] || [];
    setSelectedSubjects(newStandard.slice(0, 3));
    setFormError(null);
  };

  // When semester changes, update selected subjects
  const handleSemesterChange = (newSem: number) => {
    setSemester(newSem);
    const newStandard = courseConfig.subjectsBySemester[newSem] || [];
    setSelectedSubjects(newStandard.slice(0, 3));
    setFormError(null);
  };

  const toggleSubject = (subj: string) => {
    if (selectedSubjects.includes(subj)) {
      setSelectedSubjects(selectedSubjects.filter(s => s !== subj));
    } else {
      setSelectedSubjects([...selectedSubjects, subj]);
    }
    setFormError(null);
  };

  const removeSubject = (subj: string) => {
    setSelectedSubjects(selectedSubjects.filter(s => s !== subj));
    setFormError(null);
  };

  const addCustomSubject = () => {
    const trimmed = customSubjectInput.trim();
    if (!trimmed) {
      setCustomSubjectError('Please enter a subject name.');
      return;
    }

    const alreadyExists = selectedSubjects.some(
      s => s.toLowerCase() === trimmed.toLowerCase()
    );

    if (alreadyExists) {
      setCustomSubjectError(`"${trimmed}" is already added.`);
      return;
    }

    setSelectedSubjects([...selectedSubjects, trimmed]);
    setCustomSubjectInput('');
    setCustomSubjectError(null);
    setFormError(null);
  };

  const handleGenerate = async () => {
    if (selectedSubjects.length === 0) {
      setFormError('Please select or add at least one subject to generate your academic handover.');
      return;
    }

    setFormError(null);
    setLoading(true);
    setSaveSuccess(false);

    try {
      const report = await onGenerate({
        course,
        year,
        semester,
        subjects: selectedSubjects,
        interests: ['Academics', 'Labs & Projects'],
        situation: situation.trim() || `Coursework & semester learning for ${course} Year ${year}, Semester ${semester}`,
      });
      setCurrentReport(report);
    } catch (err) {
      console.error('Handover error:', err);
      setFormError('Failed to generate personalized handover. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    if (!currentReport) return;
    let md = `# CampusLore Personalized Handover - ${currentReport.course} (Semester ${currentReport.semester})\n\n`;
    md += `**Date Generated:** ${currentReport.dateGenerated}\n`;
    md += `**Situation:** ${currentReport.situation}\n\n`;
    md += `## Subject-by-Subject Wisdom\n\n`;

    currentReport.subjectInsights.forEach(s => {
      md += `### ${s.subject} (${s.difficulty} Difficulty)\n`;
      md += `**Recommended Advice:**\n`;
      s.consensusAdvice.forEach(a => { md += `- ${a}\n`; });
      md += `**Common Challenges:**\n`;
      s.commonChallenges.forEach(c => { md += `- ${c}\n`; });
      md += `**Common Mistakes:**\n`;
      s.commonMistakes.forEach(m => { md += `- ${m}\n`; });
      md += `\n`;
    });

    md += `## Semester Roadmap\n\n`;
    currentReport.timeManagementRoadmap.forEach(r => {
      md += `- ${r}\n`;
    });

    md += `\n---\n*${currentReport.officialVerificationReminder}*\n`;

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CampusLore_Handover_${currentReport.course}_Sem${currentReport.semester}.md`;
    a.click();
  };

  const handleSaveToDashboard = () => {
    if (!currentReport) return;
    onSaveHandover(currentReport);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div id="personalized-handover-container" className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 mb-1">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
            <span>Personalized Academic Handover</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Your Campus Handover Generator
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Receive a curated synthesis of senior advice, common exam pitfalls, and project roadmaps for your specific semester.
          </p>
        </div>
      </div>

      {/* Generator Form */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <span>🎯</span>
          <span>Specify Your Academic Situation</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Course */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Course / Degree
            </label>
            <select
              id="handover-course-select"
              value={course}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300"
            >
              {Object.entries(ACADEMIC_CURRICULUM).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Academic Year
            </label>
            <select
              id="handover-year-select"
              value={year}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300"
            >
              {validYears.map(y => (
                <option key={y} value={y}>Year {y}</option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Current Semester
            </label>
            <select
              id="handover-semester-select"
              value={semester}
              onChange={(e) => handleSemesterChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300"
            >
              {validSemesters.map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Subjects Selector */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Standard {course} Sem {semester} Subjects:
            </label>
            <span className="text-xs text-slate-500 font-medium">
              Click to toggle included subjects
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {standardSubjects.map((subj) => {
              const active = selectedSubjects.includes(subj);
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => toggleSubject(subj)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {active ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-200" />
                  ) : (
                    <Plus className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>{subj}</span>
                </button>
              );
            })}
          </div>

          {/* Active Selected Subjects List with remove 'X' buttons */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
              <span>Selected for Handover ({selectedSubjects.length}):</span>
              {selectedSubjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSubjects([])}
                  className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear All</span>
                </button>
              )}
            </div>

            {selectedSubjects.length === 0 ? (
              <p className="text-xs text-amber-700 font-medium italic">
                No subjects selected. Click subjects above or add custom ones below.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedSubjects.map((subj) => (
                  <span
                    key={subj}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-900"
                  >
                    <span>{subj}</span>
                    <button
                      type="button"
                      onClick={() => removeSubject(subj)}
                      className="rounded-full p-0.5 text-indigo-500 hover:bg-indigo-200 hover:text-indigo-900 transition"
                      title={`Remove ${subj}`}
                      aria-label={`Remove ${subj}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Custom Subject Adder */}
          <div className="pt-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Add Custom Subject or Elective:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="e.g. Artificial Intelligence, Cloud Security, Computer Vision..."
                value={customSubjectInput}
                onChange={(e) => {
                  setCustomSubjectInput(e.target.value);
                  if (customSubjectError) setCustomSubjectError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubject();
                  }
                }}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none w-full sm:w-80"
              />
              <button
                type="button"
                id="add-custom-subject-btn"
                onClick={addCustomSubject}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 shadow-2xs shrink-0"
              >
                <Plus className="h-3.5 w-3.5 text-indigo-600" />
                <span>Add Subject</span>
              </button>
            </div>
            {customSubjectError && (
              <p className="text-xs text-rose-600 font-medium mt-1">
                {customSubjectError}
              </p>
            )}
          </div>
        </div>

        {/* Situation / Goal */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Your Current Situation or Concern:
          </label>
          <textarea
            id="handover-situation-input"
            rows={2}
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="e.g. Preparing for first lab exams and want to know how to start the semester project without getting overwhelmed..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300"
          />
        </div>

        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            id="generate-handover-btn"
            disabled={loading || selectedSubjects.length === 0}
            onClick={handleGenerate}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 w-full sm:w-auto px-8 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-white" />
                <span>Compiling Senior Knowledge Base...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-indigo-200" />
                <span>Generate My Handover ({selectedSubjects.length} Subject{selectedSubjects.length === 1 ? '' : 's'})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Handover Report */}
      {currentReport && (
        <div id="printable-handover-report" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-10">
          
          {/* Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white uppercase tracking-wider">
                  CampusLore Official Handover
                </span>
                <span className="text-xs text-slate-500 font-mono">ID: {currentReport.id}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                Your Academic Handover: {currentReport.course} (Year {currentReport.year}, Semester {currentReport.semester})
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Generated {currentReport.dateGenerated} based on collective student experiences.
              </p>
            </div>

            {/* Export Actions */}
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 shadow-2xs"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Handover</span>
              </button>

              <button
                onClick={handleDownloadMarkdown}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 shadow-2xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export MD</span>
              </button>

              <button
                onClick={handleSaveToDashboard}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-2xs"
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
                <span>{saveSuccess ? 'Saved to Dashboard!' : 'Save Handover'}</span>
              </button>
            </div>
          </div>

          {/* 1. SUBJECT-BY-SUBJECT DEEP DIVE */}
          <div className="space-y-6">
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <span>Subject-by-Subject Practical Advice ({currentReport.subjectInsights.length})</span>
            </h3>

            <div className="grid grid-cols-1 gap-6">
              {currentReport.subjectInsights.map((subj) => (
                <div
                  key={subj.subject}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-bold text-slate-900">{subj.subject}</h4>
                      <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                        subj.difficulty === 'High'
                          ? 'bg-rose-100 text-rose-800'
                          : subj.difficulty === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {subj.difficulty} Difficulty
                      </span>
                    </div>

                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {subj.confidenceScore}% Consensus Evidence
                    </span>
                  </div>

                  {/* Grid of Subject Insights */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* What previous students recommend */}
                    <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                      <span className="font-bold text-emerald-900 block text-xs uppercase tracking-wide">
                        💡 What Previous Students Recommend:
                      </span>
                      <ul className="space-y-1.5 text-slate-800">
                        {subj.consensusAdvice.map((adv, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>{adv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Common Challenges */}
                    <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                      <span className="font-bold text-rose-900 block text-xs uppercase tracking-wide">
                        ⚠️ Common Challenges & Roadblocks:
                      </span>
                      <ul className="space-y-1.5 text-slate-800">
                        {subj.commonChallenges.map((ch, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-rose-600 font-bold">•</span>
                            <span>{ch}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Common Mistakes */}
                    <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                      <span className="font-bold text-amber-900 block text-xs uppercase tracking-wide">
                        🚨 Repeated Mistakes to Avoid:
                      </span>
                      <ul className="space-y-1.5 text-slate-800">
                        {subj.commonMistakes.map((m, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-600 font-bold">✕</span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Preparation & Resources */}
                    <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                      <span className="font-bold text-blue-900 block text-xs uppercase tracking-wide">
                        📚 Recommended Preparation & Resources:
                      </span>
                      <ul className="space-y-1 text-slate-700">
                        {subj.recommendedPreparation.map((p, i) => (
                          <li key={i}>• {p}</li>
                        ))}
                      </ul>
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {subj.usefulResources.map((r, i) => (
                          <span key={i} className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-medium text-blue-900">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Conflict note */}
                  {subj.conflictNote && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-950 flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                      <span><strong>Batch Variance Note:</strong> {subj.conflictNote}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 2. CHRONOLOGICAL TIME MANAGEMENT ROADMAP */}
          <div className="space-y-4">
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>Recommended Semester Execution Roadmap</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentReport.timeManagementRoadmap.map((stage, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
                    {idx + 1}
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {stage}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. GENERAL SENIOR RULES */}
          <div className="rounded-2xl bg-slate-900 p-6 text-white space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>Universal Rules from Previous Batches</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
              {currentReport.generalAdvice.map((adv, idx) => (
                <div key={idx} className="flex items-start gap-2 rounded-lg bg-slate-800/70 p-3">
                  <span className="text-indigo-400 font-bold">★</span>
                  <span>{adv}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. OFFICIAL NOTICE REMINDER */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 text-xs text-blue-950 flex items-start gap-3">
            <span className="text-lg">🏛️</span>
            <div>
              <p className="font-bold">Official Policy Verification</p>
              <p className="text-blue-900 mt-0.5">{currentReport.officialVerificationReminder}</p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
