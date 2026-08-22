import { describe, it, expect } from 'vitest';
import { generateHandoverWithAI } from '../../server/geminiService';
import { StudentExperience } from '../types';

const testDataset: StudentExperience[] = [
  {
    id: 'exp-dsa',
    subject: 'DSA',
    category: 'Academics',
    situation: 'Core semester course',
    content: 'Practice algorithmic patterns (Two Pointers, Sliding Window, DFS).',
    advice: 'Code daily and draw recursion trees on paper.',
    authorCourse: 'MCA',
    authorYear: 1,
    authorSemester: 1,
    isAnonymous: true,
    contributorSessionId: 'sess-1',
    upvotes: 10,
    helpfulCount: 15,
    qualityScore: 90,
    dateSubmitted: '2025-01-01',
    extractedInsights: {
      subject: 'DSA',
      difficulty: 'High',
      commonChallenge: 'Dynamic Programming state transitions',
      commonMistake: 'Rote memorizing specific problems',
      recommendedPrep: 'Master standard problem-solving patterns',
      keyAdvice: 'Practice pattern-based questions',
      usefulResources: ['LeetCode', 'GeeksforGeeks'],
      experienceType: 'Academic Strategy',
      tags: ['DSA', 'Algorithms'],
    },
  },
  {
    id: 'exp-dbms',
    subject: 'DBMS',
    category: 'Academics',
    situation: 'Core semester course',
    content: 'SQL queries and normalization are key.',
    advice: 'Practice queries in MySQL terminal.',
    authorCourse: 'MCA',
    authorYear: 1,
    authorSemester: 1,
    isAnonymous: true,
    contributorSessionId: 'sess-2',
    upvotes: 12,
    helpfulCount: 18,
    qualityScore: 92,
    dateSubmitted: '2025-01-02',
    extractedInsights: {
      subject: 'DBMS',
      difficulty: 'Medium',
      commonChallenge: 'Attribute closure computation',
      commonMistake: 'Only reading theory slides without terminal practice',
      recommendedPrep: 'Revise SQL joins and keys',
      keyAdvice: 'Practice SQL queries directly',
      usefulResources: ['MySQL Docs'],
      experienceType: 'Academic Strategy',
      tags: ['DBMS', 'SQL'],
    },
  },
  {
    id: 'exp-ml',
    subject: 'ML',
    category: 'Academics',
    situation: 'Elective course',
    content: 'Math and Linear algebra foundations are critical for ML models.',
    advice: 'Implement algorithms from scratch using NumPy before using Scikit-Learn.',
    authorCourse: 'MCA',
    authorYear: 2,
    authorSemester: 3,
    isAnonymous: true,
    contributorSessionId: 'sess-3',
    upvotes: 8,
    helpfulCount: 11,
    qualityScore: 89,
    dateSubmitted: '2025-01-03',
    extractedInsights: {
      subject: 'ML',
      difficulty: 'High',
      commonChallenge: 'Mathematical derivations and gradient descent',
      commonMistake: 'Treating libraries as black boxes',
      recommendedPrep: 'Brush up Linear Algebra and Calculus',
      keyAdvice: 'Implement basic algorithms with NumPy',
      usefulResources: ['Scikit-learn Docs', 'Coursera ML'],
      experienceType: 'Academic Strategy',
      tags: ['ML', 'Machine Learning'],
    },
  },
];

describe('Personalized Semester Handover Generation Tests', () => {
  // TEST A: selectedSubjects = ["DSA"]
  it('TEST A: generates handover with ONLY DSA content when selectedSubjects = ["DSA"]', async () => {
    const report = await generateHandoverWithAI(
      {
        course: 'MCA',
        year: 1,
        semester: 1,
        subjects: ['DSA'],
        situation: 'Semester start preparation',
        interests: ['Academics'],
      },
      testDataset
    );

    const generatedSubjects = report.subjectInsights.map((s) => s.subject.toUpperCase());
    expect(generatedSubjects).toContain('DSA');
    expect(generatedSubjects).not.toContain('DBMS');
    expect(generatedSubjects).not.toContain('JAVA');
    expect(generatedSubjects).not.toContain('ML');
    expect(report.subjectInsights).toHaveLength(1);
  });

  // TEST B: selectedSubjects = ["DSA", "DBMS"]
  it('TEST B: generates handover with DSA and DBMS content when selectedSubjects = ["DSA", "DBMS"]', async () => {
    const report = await generateHandoverWithAI(
      {
        course: 'MCA',
        year: 1,
        semester: 1,
        subjects: ['DSA', 'DBMS'],
        situation: 'Core academic track',
        interests: ['Academics'],
      },
      testDataset
    );

    const generatedSubjects = report.subjectInsights.map((s) => s.subject.toUpperCase());
    expect(generatedSubjects).toContain('DSA');
    expect(generatedSubjects).toContain('DBMS');
    expect(generatedSubjects).not.toContain('JAVA');
    expect(generatedSubjects).not.toContain('ML');
    expect(report.subjectInsights).toHaveLength(2);
  });

  // TEST C: selectedSubjects = ["DSA", "DBMS", "ML"]
  it('TEST C: generates handover with DSA, DBMS, and ML content when selectedSubjects = ["DSA", "DBMS", "ML"]', async () => {
    const report = await generateHandoverWithAI(
      {
        course: 'MCA',
        year: 2,
        semester: 3,
        subjects: ['DSA', 'DBMS', 'ML'],
        situation: 'Advanced electives and projects',
        interests: ['Academics', 'Projects'],
      },
      testDataset
    );

    const generatedSubjects = report.subjectInsights.map((s) => s.subject.toUpperCase());
    expect(generatedSubjects).toContain('DSA');
    expect(generatedSubjects).toContain('DBMS');
    expect(generatedSubjects).toContain('ML');
    expect(generatedSubjects).not.toContain('JAVA');
    expect(report.subjectInsights).toHaveLength(3);
  });

  // TEST D: selectedSubjects = []
  it('TEST D: handles empty subject selection gracefully without throwing exceptions', async () => {
    const report = await generateHandoverWithAI(
      {
        course: 'MCA',
        year: 1,
        semester: 1,
        subjects: [] as string[],
        situation: 'General campus guidance',
        interests: ['Academics'],
      },
      testDataset
    );

    expect(report).toBeDefined();
    expect(report.subjectInsights).toHaveLength(0);
    expect(report.officialVerificationReminder).toBeDefined();
    expect(report.generalAdvice.length).toBeGreaterThan(0);
  });
});
