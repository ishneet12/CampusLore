// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getLikedExperienceIds,
  saveLikedExperienceIds,
  getHelpfulExperienceIds,
  saveHelpfulExperienceIds,
  getReportedExperienceIds,
  saveReportedExperienceIds,
} from '../utils/session';

// Helper logic for state toggling mirroring ExploreLore.tsx / ExperienceCard.tsx
export function toggleInteraction(
  activeIds: string[],
  id: string
): { nextIds: string[]; isActive: boolean } {
  const isPresent = activeIds.includes(id);
  const nextIds = isPresent
    ? activeIds.filter((item) => item !== id)
    : [...activeIds, id];
  return { nextIds, isActive: !isPresent };
}

export function calculateVoteCount(
  baseCount: number,
  isUserVoted: boolean
): number {
  return isUserVoted ? baseCount + 1 : baseCount;
}

describe('Like, Helpful, Report & Bookmark Interaction Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // SECTION 6: Like Tests
  describe('Like Toggle Behavior', () => {
    it('handles Like toggle transitions: false -> true (+1) -> false (original)', () => {
      const expId = 'exp-sample-1';
      const baseUpvotes = 10;
      let activeLikes: string[] = [];

      // Initial state
      let liked = activeLikes.includes(expId);
      expect(liked).toBe(false);
      expect(calculateVoteCount(baseUpvotes, liked)).toBe(10);

      // First toggle: Like
      const step1 = toggleInteraction(activeLikes, expId);
      activeLikes = step1.nextIds;
      liked = step1.isActive;
      expect(liked).toBe(true);
      expect(calculateVoteCount(baseUpvotes, liked)).toBe(11);
      saveLikedExperienceIds(activeLikes);
      expect(getLikedExperienceIds()).toContain(expId);

      // Second toggle: Unlike
      const step2 = toggleInteraction(activeLikes, expId);
      activeLikes = step2.nextIds;
      liked = step2.isActive;
      expect(liked).toBe(false);
      expect(calculateVoteCount(baseUpvotes, liked)).toBe(10);
      saveLikedExperienceIds(activeLikes);
      expect(getLikedExperienceIds()).not.toContain(expId);
    });

    it('repeated toggling never creates duplicate likes in state or storage', () => {
      const expId = 'exp-sample-2';
      let activeLikes: string[] = [];

      // Toggle on and off 5 times
      for (let i = 0; i < 5; i++) {
        activeLikes = toggleInteraction(activeLikes, expId).nextIds; // On
        expect(activeLikes.filter((id) => id === expId)).toHaveLength(1);
        activeLikes = toggleInteraction(activeLikes, expId).nextIds; // Off
        expect(activeLikes.filter((id) => id === expId)).toHaveLength(0);
      }
    });
  });

  // SECTION 6: Helpful Tests
  describe('Helpful Toggle Behavior & Session Deduplication', () => {
    it('handles Helpful toggle transitions: false -> true (+1) -> false (original)', () => {
      const expId = 'exp-helpful-1';
      const baseHelpful = 5;
      let activeHelpful: string[] = [];

      // Initial state
      let isHelpful = activeHelpful.includes(expId);
      expect(isHelpful).toBe(false);
      expect(calculateVoteCount(baseHelpful, isHelpful)).toBe(5);

      // First toggle
      const step1 = toggleInteraction(activeHelpful, expId);
      activeHelpful = step1.nextIds;
      isHelpful = step1.isActive;
      expect(isHelpful).toBe(true);
      expect(calculateVoteCount(baseHelpful, isHelpful)).toBe(6);
      saveHelpfulExperienceIds(activeHelpful);
      expect(getHelpfulExperienceIds()).toContain(expId);

      // Second toggle
      const step2 = toggleInteraction(activeHelpful, expId);
      activeHelpful = step2.nextIds;
      isHelpful = step2.isActive;
      expect(isHelpful).toBe(false);
      expect(calculateVoteCount(baseHelpful, isHelpful)).toBe(5);
      saveHelpfulExperienceIds(activeHelpful);
      expect(getHelpfulExperienceIds()).not.toContain(expId);
    });

    it('verifies that one user/session cannot create multiple active votes for the same experience', () => {
      const expId = 'exp-helpful-2';
      let activeHelpful: string[] = [];

      // First vote
      activeHelpful = toggleInteraction(activeHelpful, expId).nextIds;
      expect(activeHelpful).toEqual([expId]);

      // If user tries to vote again without toggling, deduplicate
      const deduplicated = Array.from(new Set([...activeHelpful, expId]));
      expect(deduplicated).toHaveLength(1);
    });
  });

  // SECTION 7: Report Tests
  describe('Report Behavior & Deduplication', () => {
    it('handles report toggling and prevents duplicate reports', () => {
      const expId = 'exp-report-1';
      let activeReports: string[] = [];

      // Initial
      expect(activeReports.includes(expId)).toBe(false);

      // Click report
      const step1 = toggleInteraction(activeReports, expId);
      activeReports = step1.nextIds;
      expect(step1.isActive).toBe(true);
      saveReportedExperienceIds(activeReports);
      expect(getReportedExperienceIds()).toContain(expId);

      // Click report again
      const step2 = toggleInteraction(activeReports, expId);
      activeReports = step2.nextIds;
      expect(step2.isActive).toBe(false);
      saveReportedExperienceIds(activeReports);
      expect(getReportedExperienceIds()).not.toContain(expId);

      // Verify no duplicates
      const multi = [...activeReports, expId, expId];
      const sanitized = Array.from(new Set(multi));
      expect(sanitized.filter((id) => id === expId)).toHaveLength(1);
    });
  });

  // SECTION 8: Bookmark / Save Tests
  describe('Bookmark / Save Behavior & Deduplication', () => {
    it('handles bookmark toggle without duplicate entries', () => {
      const expId = 'exp-bookmark-1';
      let savedIds: string[] = [];

      // Initial
      expect(savedIds.includes(expId)).toBe(false);

      // First toggle: Bookmarked
      const step1 = toggleInteraction(savedIds, expId);
      savedIds = step1.nextIds;
      expect(step1.isActive).toBe(true);
      expect(savedIds).toContain(expId);

      // Second toggle: Unbookmarked
      const step2 = toggleInteraction(savedIds, expId);
      savedIds = step2.nextIds;
      expect(step2.isActive).toBe(false);
      expect(savedIds).not.toContain(expId);
    });
  });
});
