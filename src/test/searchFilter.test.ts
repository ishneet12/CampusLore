import { describe, it, expect } from 'vitest';
import { StudentExperience } from '../types';

export function filterExperiences(
  experiences: StudentExperience[],
  filters: {
    subject?: string;
    category?: string;
    course?: string;
    searchQuery?: string;
  }
): StudentExperience[] {
  const { subject = 'All', category = 'All', course = 'All', searchQuery = '' } = filters;
  const q = searchQuery.toLowerCase().trim();

  return experiences.filter((exp) => {
    const matchSubject =
      subject === 'All' || exp.subject.toLowerCase() === subject.toLowerCase();

    const matchCategory =
      category === 'All' || exp.category.toLowerCase() === category.toLowerCase();

    const matchCourse =
      course === 'All' ||
      exp.authorCourse.toLowerCase().includes(course.toLowerCase()) ||
      course.toLowerCase().includes(exp.authorCourse.toLowerCase());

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
  });
}

export function computeConsensusRatio(
  relevantReports: StudentExperience[],
  supportingPredicate: (exp: StudentExperience) => boolean
): { supportedCount: number; totalDenominator: number; ratioText: string; percentage: number | null } {
  const total = relevantReports.length;
  if (total === 0) {
    return {
      supportedCount: 0,
      totalDenominator: 0,
      ratioText: '0 of 0',
      percentage: null,
    };
  }

  const supported = relevantReports.filter(supportingPredicate).length;
  return {
    supportedCount: supported,
    totalDenominator: total,
    ratioText: `${supported} of ${total}`,
    percentage: Math.round((supported / total) * 100),
  };
}

const mockCatalog: StudentExperience[] = [
  {
    id: 'exp-1',
    subject: 'DBMS',
    category: 'Academics',
    situation: 'Semester 2 exams',
    content: 'Normalization and SQL joins were the focus of the exam.',
    advice: 'Practice writing queries on terminal.',
    authorCourse: 'MCA',
    authorYear: 1,
    authorSemester: 2,
    isAnonymous: true,
    contributorSessionId: 's1',
    upvotes: 5,
    helpfulCount: 8,
    qualityScore: 90,
    dateSubmitted: '2025-01-01',
    extractedInsights: {
      subject: 'DBMS',
      difficulty: 'Medium',
      commonChallenge: 'Attribute Closure',
      commonMistake: 'Relying on slides',
      recommendedPrep: 'Practice SQL',
      keyAdvice: 'Practice queries on terminal',
      usefulResources: ['MySQL'],
      experienceType: 'Academic Strategy',
      tags: ['DBMS'],
    },
  },
  {
    id: 'exp-2',
    subject: 'DSA',
    category: 'Academics',
    situation: 'Semester 1 exams',
    content: 'Trees, Graphs, and Dynamic Programming algorithms.',
    advice: 'Practice LeetCode pattern questions daily.',
    authorCourse: 'B.Tech CSE',
    authorYear: 1,
    authorSemester: 1,
    isAnonymous: true,
    contributorSessionId: 's2',
    upvotes: 12,
    helpfulCount: 15,
    qualityScore: 95,
    dateSubmitted: '2025-01-02',
    extractedInsights: {
      subject: 'DSA',
      difficulty: 'High',
      commonChallenge: 'DP memoization',
      commonMistake: 'Memorizing solutions',
      recommendedPrep: 'Learn patterns',
      keyAdvice: 'Practice patterns daily',
      usefulResources: ['LeetCode'],
      experienceType: 'Academic Strategy',
      tags: ['DSA'],
    },
  },
  {
    id: 'exp-3',
    subject: 'Java',
    category: 'Courses',
    situation: 'Semester 2 lab',
    content: 'Object Oriented Programming principles and Collections framework.',
    advice: 'Build a small application using Java Collections.',
    authorCourse: 'BCA',
    authorYear: 1,
    authorSemester: 2,
    isAnonymous: true,
    contributorSessionId: 's3',
    upvotes: 4,
    helpfulCount: 6,
    qualityScore: 88,
    dateSubmitted: '2025-01-03',
    extractedInsights: {
      subject: 'Java',
      difficulty: 'Medium',
      commonChallenge: 'Generics and Collections',
      commonMistake: 'Ignoring memory leaks',
      recommendedPrep: 'Practice Core OOP',
      keyAdvice: 'Build a small app',
      usefulResources: ['Java Docs'],
      experienceType: 'Academic Strategy',
      tags: ['Java'],
    },
  },
];

describe('Search, Filtering & Evidence Count Tests', () => {
  // Search for DBMS
  it('returns only DBMS report when searching "DBMS"', () => {
    const results = filterExperiences(mockCatalog, { searchQuery: 'DBMS' });
    expect(results).toHaveLength(1);
    expect(results[0].subject).toBe('DBMS');
  });

  // Search for non-existent topic
  it('returns 0 results when searching for non-existent topic "Quantum Computing"', () => {
    const results = filterExperiences(mockCatalog, { searchQuery: 'Quantum Computing' });
    expect(results).toHaveLength(0);
  });

  // Subject filter
  it('returns only DSA records when filtering by subject "DSA"', () => {
    const results = filterExperiences(mockCatalog, { subject: 'DSA' });
    expect(results).toHaveLength(1);
    expect(results[0].subject).toBe('DSA');
    expect(results.some((r) => r.subject === 'DBMS')).toBe(false);
  });

  // Combined filters
  it('strictly respects combined filters and does not return cross-department or unrelated records', () => {
    // MCA + DBMS -> 1 result
    const mcaDbms = filterExperiences(mockCatalog, {
      subject: 'DBMS',
      course: 'MCA',
    });
    expect(mcaDbms).toHaveLength(1);
    expect(mcaDbms[0].subject).toBe('DBMS');

    // B.Tech + DBMS -> 0 results (since our mock DBMS is MCA)
    const btechDbms = filterExperiences(mockCatalog, {
      subject: 'DBMS',
      course: 'B.Tech CSE',
    });
    expect(btechDbms).toHaveLength(0);
  });

  // SECTION 10: Evidence Count & Ratio tests
  describe('Evidence Ratio & Non-Fabrication Tests', () => {
    it('calculates ratio strictly from relevant reports: 6 of 8 supports insight', () => {
      // 8 relevant DBMS reports
      const eightDbmsReports: StudentExperience[] = Array.from({ length: 8 }, (_, i) => ({
        ...mockCatalog[0],
        id: `dbms-${i}`,
        content: i < 6 ? 'Terminal practice was essential for lab' : 'Only read lecture slides',
      }));

      const { supportedCount, totalDenominator, ratioText, percentage } = computeConsensusRatio(
        eightDbmsReports,
        (exp) => exp.content.includes('Terminal practice')
      );

      expect(supportedCount).toBe(6);
      expect(totalDenominator).toBe(8);
      expect(ratioText).toBe('6 of 8');
      expect(percentage).toBe(75);
    });

    it('returns 0 evidence and no fabricated percentage when 0 matching reports exist', () => {
      const { supportedCount, totalDenominator, ratioText, percentage } = computeConsensusRatio(
        [],
        () => true
      );

      expect(supportedCount).toBe(0);
      expect(totalDenominator).toBe(0);
      expect(ratioText).toBe('0 of 0');
      expect(percentage).toBeNull();
    });
  });
});
