import { describe, it, expect } from 'vitest';
import { answerCampusQueryWithAI } from '../../server/geminiService';
import { StudentExperience } from '../types';

const sampleDataset: StudentExperience[] = [
  {
    id: 'exp-dbms-1',
    subject: 'DBMS',
    category: 'Academics',
    situation: 'Semester 2 core course and lab',
    content: 'Focus heavily on SQL joins, aggregate functions, and attribute closure for Normalization.',
    advice: 'Practice queries on MySQL terminal rather than memorizing syntax from slides.',
    authorCourse: 'MCA',
    authorYear: 1,
    authorSemester: 2,
    isAnonymous: true,
    contributorSessionId: 'session-101',
    upvotes: 14,
    helpfulCount: 22,
    qualityScore: 95,
    dateSubmitted: '2025-01-10',
    extractedInsights: {
      subject: 'DBMS',
      difficulty: 'Medium',
      commonChallenge: 'Normalization (3NF / BCNF) and Attribute Closure',
      commonMistake: 'Relying exclusively on lecture slides instead of practical terminal queries',
      recommendedPrep: 'Revise SQL joins, subqueries, and table constraints',
      keyAdvice: 'Practice SQL queries directly on terminal/MySQL workbench',
      usefulResources: ['MySQL Workbench', 'HackerRank Database Track'],
      experienceType: 'Academic Strategy',
      tags: ['DBMS', 'SQL', 'Academics', 'Normalization'],
    },
  },
  {
    id: 'exp-dbms-2',
    subject: 'DBMS',
    category: 'Academics',
    situation: 'Semester lab project submission',
    content: 'Design your database schema with foreign keys early. Cascade deletes can break your project demo.',
    advice: 'Start the semester project right after Module 2.',
    authorCourse: 'MCA',
    authorYear: 1,
    authorSemester: 2,
    isAnonymous: false,
    authorName: 'Rohan Sharma',
    contributorSessionId: 'session-102',
    upvotes: 18,
    helpfulCount: 19,
    qualityScore: 92,
    dateSubmitted: '2025-01-15',
    extractedInsights: {
      subject: 'DBMS',
      difficulty: 'Medium',
      commonChallenge: 'Foreign key constraints and cascade rules',
      commonMistake: 'Delaying schema normalization until final week',
      recommendedPrep: 'Design ER diagrams and normalized relations early',
      keyAdvice: 'Start project schema right after Module 2',
      usefulResources: ['Navathe Textbook', 'PostgreSQL Docs'],
      experienceType: 'Academic Strategy',
      tags: ['DBMS', 'Project', 'Academics'],
    },
  },
  {
    id: 'exp-dsa-1',
    subject: 'DSA',
    category: 'Academics',
    situation: 'Semester 1 foundational algorithm track',
    content: 'Recursion and Dynamic Programming state transitions were the hardest part.',
    advice: 'Learn algorithmic patterns like Two Pointers and Sliding Window rather than memorizing random solutions.',
    authorCourse: 'B.Tech CSE',
    authorYear: 1,
    authorSemester: 1,
    isAnonymous: true,
    contributorSessionId: 'session-103',
    upvotes: 35,
    helpfulCount: 42,
    qualityScore: 98,
    dateSubmitted: '2025-01-05',
    extractedInsights: {
      subject: 'DSA',
      difficulty: 'High',
      commonChallenge: 'Recursion call stack tracing and DP state transitions',
      commonMistake: 'Rote memorization instead of hands-on practice',
      recommendedPrep: 'Master fundamental problem-solving patterns',
      keyAdvice: 'Practice pattern-based LeetCode problems daily',
      usefulResources: ['LeetCode', 'GeeksforGeeks'],
      experienceType: 'Academic Strategy',
      tags: ['DSA', 'Algorithms', 'LeetCode', 'Recursion'],
    },
  },
  {
    id: 'exp-java-1',
    subject: 'Java',
    category: 'Courses',
    situation: 'OOP lab practical evaluation',
    content: 'Multithreading and Java Collections framework are heavily quizzed during lab viva.',
    advice: 'Build a mini-application using JavaFX or Swing to cement concepts.',
    authorCourse: 'BCA',
    authorYear: 2,
    authorSemester: 3,
    isAnonymous: false,
    authorName: 'Pooja V',
    contributorSessionId: 'session-104',
    upvotes: 11,
    helpfulCount: 15,
    qualityScore: 88,
    dateSubmitted: '2025-01-20',
    extractedInsights: {
      subject: 'Java',
      difficulty: 'Medium',
      commonChallenge: 'Multithreading synchronization and Collections',
      commonMistake: 'Ignoring exception handling edge cases',
      recommendedPrep: 'Practice Core Java OOP principles',
      keyAdvice: 'Build a small GUI or CLI project',
      usefulResources: ['Java Docs', 'Baeldung'],
      experienceType: 'Academic Strategy',
      tags: ['Java', 'OOP', 'Lab Viva'],
    },
  },
];

describe('Ask CampusLore Grounding & Evidence Retrieval Tests', () => {
  // TEST A: Relevant query
  it('TEST A: retrieves DBMS-related reports and excludes unrelated DSA/Java reports for DBMS query', async () => {
    const result = await answerCampusQueryWithAI('What should I know before starting DBMS?', sampleDataset);

    expect(result.evidenceCount).toBeGreaterThanOrEqual(2);
    expect(result.matchingExperiences.length).toBeGreaterThan(0);

    // Verify all returned matching experiences belong to DBMS
    result.matchingExperiences.forEach((exp) => {
      const isRelevant =
        exp.subject.toLowerCase() === 'dbms' ||
        exp.content.toLowerCase().includes('sql') ||
        exp.content.toLowerCase().includes('database');
      expect(isRelevant).toBe(true);
    });

    // Unrelated reports (e.g. pure DSA/Java) must NOT be in the matching experiences
    const containsDSA = result.matchingExperiences.some((exp) => exp.subject === 'DSA');
    expect(containsDSA).toBe(false);

    const containsJava = result.matchingExperiences.some((exp) => exp.subject === 'Java');
    expect(containsJava).toBe(false);
  });

  // TEST B: No relevant evidence (Zero-evidence state)
  it('TEST B: returns Limited Evidence and 0 matching reports when queried about unknown topic (Quantum Computing)', async () => {
    const result = await answerCampusQueryWithAI('What do students recommend about quantum computing?', sampleDataset);

    // Verify zero evidence counts
    expect(result.evidenceCount).toBe(0);
    expect(result.matchingExperiences).toHaveLength(0);
    expect(result.confidenceLevel).toBe('Limited Evidence');
    expect(result.shortAnswer).toContain('does not currently have verified student reports');
    expect(result.sampleSizeText).toContain('0 student reports found');
    expect(result.conflictingExperiences).toHaveLength(0);

    // Crucial: Must not inject unrelated DBMS or DSA reports into evidence
    expect(result.matchingExperiences.some((e) => e.subject === 'DBMS')).toBe(false);
    expect(result.matchingExperiences.some((e) => e.subject === 'DSA')).toBe(false);
  });

  // TEST C: Subject relevance (DSA query)
  it('TEST C: uses DSA reports and does not use DBMS reports when asking about DSA mistakes', async () => {
    const result = await answerCampusQueryWithAI('What mistakes do students make in DSA?', sampleDataset);

    expect(result.evidenceCount).toBeGreaterThanOrEqual(1);
    expect(result.matchingExperiences.some((e) => e.subject === 'DSA')).toBe(true);

    // Must not include DBMS reports as evidence for DSA query
    expect(result.matchingExperiences.some((e) => e.subject === 'DBMS')).toBe(false);

    // Advice must contain algorithmic / data structures guidance rather than SQL
    expect(result.shortAnswer.toLowerCase()).toMatch(/dsa|algorithm|data structure|recursion/);
    expect(result.shortAnswer.toLowerCase()).not.toContain('sql');
  });

  // Evidence count calculation & Denominator accuracy test
  it('calculates evidence count strictly from actual matching reports without inflating denominator', async () => {
    // 2 DBMS out of 4 total dataset
    const result = await answerCampusQueryWithAI('DBMS', sampleDataset);
    expect(result.evidenceCount).toBe(2);
    expect(result.matchingExperiences.length).toBeLessThanOrEqual(2);
  });
});
