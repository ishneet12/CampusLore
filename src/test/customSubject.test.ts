import { describe, it, expect } from 'vitest';

/**
 * Pure state reducer / helper matching MyHandover.tsx custom subject logic
 */
export function handleAddCustomSubject(
  currentSubjects: string[],
  input: string
): { updatedSubjects: string[]; error: string | null } {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      updatedSubjects: currentSubjects,
      error: 'Please enter a subject name.',
    };
  }

  const alreadyExists = currentSubjects.some(
    (s) => s.toLowerCase() === trimmed.toLowerCase()
  );

  if (alreadyExists) {
    return {
      updatedSubjects: currentSubjects,
      error: `"${trimmed}" is already added.`,
    };
  }

  return {
    updatedSubjects: [...currentSubjects, trimmed],
    error: null,
  };
}

describe('Custom Subject Input & Validation Tests', () => {
  it('adds valid custom subject "ML" to selected subjects', () => {
    const initial: string[] = ['DSA', 'DBMS'];
    const { updatedSubjects, error } = handleAddCustomSubject(initial, 'ML');

    expect(error).toBeNull();
    expect(updatedSubjects).toEqual(['DSA', 'DBMS', 'ML']);
    expect(updatedSubjects).toHaveLength(3);
  });

  it('rejects duplicate custom subject case-insensitively and does not add it twice', () => {
    const initial: string[] = ['DSA', 'DBMS', 'ML'];
    
    // Attempt adding "ML" again
    const res1 = handleAddCustomSubject(initial, 'ML');
    expect(res1.error).toBe('"ML" is already added.');
    expect(res1.updatedSubjects).toEqual(initial);

    // Attempt adding "ml" (lowercase)
    const res2 = handleAddCustomSubject(initial, 'ml');
    expect(res2.error).toBe('"ml" is already added.');
    expect(res2.updatedSubjects).toEqual(initial);
  });

  it('rejects empty input string', () => {
    const initial: string[] = ['DSA'];
    const { updatedSubjects, error } = handleAddCustomSubject(initial, '');

    expect(error).toBe('Please enter a subject name.');
    expect(updatedSubjects).toEqual(initial);
  });

  it('rejects whitespace-only input string', () => {
    const initial: string[] = ['DSA'];
    const { updatedSubjects, error } = handleAddCustomSubject(initial, '    ');

    expect(error).toBe('Please enter a subject name.');
    expect(updatedSubjects).toEqual(initial);
  });

  it('appends "ML" to ["DSA", "DBMS"] resulting in ["DSA", "DBMS", "ML"]', () => {
    const initial = ['DSA', 'DBMS'];
    const { updatedSubjects } = handleAddCustomSubject(initial, '  ML  ');

    expect(updatedSubjects).toEqual(['DSA', 'DBMS', 'ML']);
  });
});
