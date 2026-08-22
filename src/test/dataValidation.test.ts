import { describe, it, expect } from 'vitest';
import { extractInsightsFromContent } from '../../server/geminiService';
import { StudentExperience, CategoryType } from '../types';

export interface SubmissionFormInput {
  subject: string;
  category: CategoryType;
  content: string;
  advice: string;
  situation?: string;
  authorCourse: string;
  authorYear: number;
  authorSemester: number;
  isAnonymous?: boolean;
  authorName?: string;
  resourceLinks?: string[];
}

export function validateExperienceSubmission(input: Partial<SubmissionFormInput>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!input.subject || !input.subject.trim()) {
    errors.push('Subject is required.');
  }

  if (!input.content || !input.content.trim()) {
    errors.push('Experience content is required.');
  }

  if (!input.advice || !input.advice.trim()) {
    errors.push('Key advice is required.');
  }

  if (!input.authorCourse || !input.authorCourse.trim()) {
    errors.push('Course is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function buildStructuredExperience(
  input: SubmissionFormInput,
  sessionId: string
): StudentExperience {
  const insights = extractInsightsFromContent(
    input.content,
    input.subject,
    input.category,
    input.situation
  );

  return {
    id: `exp-${Date.now()}`,
    subject: input.subject.trim(),
    category: input.category,
    situation: input.situation?.trim() || '',
    content: input.content.trim(),
    advice: input.advice.trim(),
    authorCourse: input.authorCourse.trim(),
    authorYear: input.authorYear,
    authorSemester: input.authorSemester,
    isAnonymous: input.isAnonymous ?? true,
    authorName: input.isAnonymous ? undefined : input.authorName?.trim(),
    contributorSessionId: sessionId,
    upvotes: 0,
    helpfulCount: 0,
    qualityScore: 100,
    dateSubmitted: new Date().toISOString().split('T')[0],
    extractedInsights: insights,
  };
}

describe('Experience Submission Validation & Structured Extraction Tests', () => {
  it('rejects submission with empty fields', () => {
    const { isValid, errors } = validateExperienceSubmission({});
    expect(isValid).toBe(false);
    expect(errors).toContain('Subject is required.');
    expect(errors).toContain('Experience content is required.');
    expect(errors).toContain('Key advice is required.');
    expect(errors).toContain('Course is required.');
  });

  it('rejects submission with empty subject or whitespace-only subject', () => {
    const { isValid, errors } = validateExperienceSubmission({
      subject: '   ',
      category: 'Academics',
      content: 'Good course.',
      advice: 'Study well.',
      authorCourse: 'MCA',
    });
    expect(isValid).toBe(false);
    expect(errors).toContain('Subject is required.');
  });

  it('rejects submission with empty content or advice', () => {
    const { isValid, errors } = validateExperienceSubmission({
      subject: 'Operating Systems',
      category: 'Academics',
      content: '',
      advice: '   ',
      authorCourse: 'MCA',
    });
    expect(isValid).toBe(false);
    expect(errors).toContain('Experience content is required.');
    expect(errors).toContain('Key advice is required.');
  });

  it('validates and creates structured experience data accurately', () => {
    const validForm: SubmissionFormInput = {
      subject: 'DBMS',
      category: 'Academics',
      situation: 'Preparing for 2nd semester end-term practical and theory',
      content: 'Focus heavily on SQL joins, attribute closure for normalization, and B+ tree indexing.',
      advice: 'Practice queries directly on terminal. Do not rely solely on PowerPoint slides.',
      authorCourse: 'MCA',
      authorYear: 1,
      authorSemester: 2,
      isAnonymous: false,
      authorName: 'Priya Patel',
    };

    const validation = validateExperienceSubmission(validForm);
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toHaveLength(0);

    const structured = buildStructuredExperience(validForm, 'session-priya-123');
    expect(structured.id).toBeDefined();
    expect(structured.subject).toBe('DBMS');
    expect(structured.authorName).toBe('Priya Patel');
    expect(structured.isAnonymous).toBe(false);
    expect(structured.qualityScore).toBe(100);
    expect(structured.extractedInsights).toBeDefined();
    expect(structured.extractedInsights?.tags.length).toBeGreaterThan(0);
    expect(structured.dateSubmitted).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
