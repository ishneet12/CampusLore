import { describe, it, expect } from 'vitest';
import { StudentExperience } from '../types';

interface ContributionStore {
  experiences: StudentExperience[];
}

export function createContribution(
  store: ContributionStore,
  userId: string,
  data: Partial<StudentExperience>
): StudentExperience {
  const newExp: StudentExperience = {
    id: `exp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    subject: data.subject || 'General',
    category: data.category || 'Academics',
    situation: data.situation || '',
    content: data.content || '',
    advice: data.advice || '',
    authorCourse: data.authorCourse || 'MCA',
    authorYear: data.authorYear || 1,
    authorSemester: data.authorSemester || 1,
    isAnonymous: data.isAnonymous ?? true,
    authorName: data.isAnonymous ? undefined : data.authorName,
    contributorSessionId: userId,
    upvotes: 0,
    helpfulCount: 0,
    qualityScore: 100,
    dateSubmitted: new Date().toISOString().split('T')[0],
    extractedInsights: {
      subject: data.subject || 'General',
      difficulty: 'Medium',
      commonChallenge: 'Standard academic requirements',
      commonMistake: 'Late preparation',
      recommendedPrep: 'Review syllabus',
      keyAdvice: data.advice || 'Follow coursework guidelines',
      usefulResources: ['Syllabus'],
      experienceType: 'Academic Strategy',
      tags: [data.subject || 'General'],
    },
  };

  store.experiences.push(newExp);
  return newExp;
}

export function getMyContributions(
  store: ContributionStore,
  userId: string
): StudentExperience[] {
  return store.experiences.filter(
    (exp) => exp.contributorSessionId === userId
  );
}

export function formatPublicExperience(
  exp: StudentExperience
): Omit<StudentExperience, 'contributorSessionId'> & { displayName: string } {
  const { contributorSessionId, ...rest } = exp;
  return {
    ...rest,
    displayName: exp.isAnonymous ? 'Anonymous Senior' : exp.authorName || 'Student Contributor',
  };
}

describe('Contribution Flow, User Ownership & Anonymous Privacy Tests', () => {
  it('associates contribution with user-1 and allows user-1 to retrieve it', () => {
    const store: ContributionStore = { experiences: [] };
    const user1 = 'user-1';

    const created = createContribution(store, user1, {
      subject: 'Operating Systems',
      content: 'Process synchronization and semaphores are heavily tested in exams.',
      advice: 'Practice producer-consumer problem pseudocode on paper.',
      isAnonymous: false,
      authorName: 'Alex Doe',
    });

    expect(created.contributorSessionId).toBe(user1);

    const user1Contributions = getMyContributions(store, user1);
    expect(user1Contributions).toHaveLength(1);
    expect(user1Contributions[0].id).toBe(created.id);
    expect(user1Contributions[0].subject).toBe('Operating Systems');
  });

  it('preserves user ownership for anonymous contribution while sanitizing public identity', () => {
    const store: ContributionStore = { experiences: [] };
    const user1 = 'user-1';

    const anonExp = createContribution(store, user1, {
      subject: 'Computer Networks',
      content: 'Subnetting calculations need speed during tests.',
      advice: 'Memorize IP CIDR masks and powers of 2.',
      isAnonymous: true,
      authorName: 'Secret Student',
    });

    // Contributor user-1 can still retrieve their own submission
    const mySubmissions = getMyContributions(store, user1);
    expect(mySubmissions).toHaveLength(1);
    expect(mySubmissions[0].id).toBe(anonExp.id);

    // Public view hides confidential name
    const publicView = formatPublicExperience(anonExp);
    expect(publicView.displayName).toBe('Anonymous Senior');
    expect(publicView.authorName).toBeUndefined();
    expect((publicView as any).contributorSessionId).toBeUndefined();
  });

  it('prevents user-2 from retrieving user-1 private contributions as their own', () => {
    const store: ContributionStore = { experiences: [] };
    const user1 = 'user-1';
    const user2 = 'user-2';

    // user-1 creates a contribution
    createContribution(store, user1, {
      subject: 'Compiler Design',
      content: 'LL(1) parsing table construction.',
      advice: 'Compute FIRST and FOLLOW sets systematically.',
      isAnonymous: true,
    });

    // user-2 checks their contributions
    const user2Contributions = getMyContributions(store, user2);
    expect(user2Contributions).toHaveLength(0);

    // user-2 creates their own contribution
    createContribution(store, user2, {
      subject: 'Cloud Computing',
      content: 'Docker containerization lab exercises.',
      advice: 'Learn basic Dockerfile commands.',
      isAnonymous: true,
    });

    expect(getMyContributions(store, user2)).toHaveLength(1);
    expect(getMyContributions(store, user1)).toHaveLength(1);
  });
});
