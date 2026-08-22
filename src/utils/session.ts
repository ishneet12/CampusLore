// Stable session management and local interactions persistence for CampusLore

const SESSION_KEY = 'campuslore_user_session_id';
const LIKED_EXP_KEY = 'campuslore_liked_exp_ids';
const HELPFUL_EXP_KEY = 'campuslore_helpful_exp_ids';
const REPORTED_EXP_KEY = 'campuslore_reported_exp_ids';
const MY_CONTRIBUTIONS_KEY = 'campuslore_my_contribution_ids';

/**
 * Returns a stable demo user / session identifier.
 * Persists in localStorage across browser refreshes.
 */
export function getUserSessionId(): string {
  try {
    let sessionId = localStorage.getItem(SESSION_KEY);
    if (!sessionId) {
      sessionId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem(SESSION_KEY, sessionId);
    }
    return sessionId;
  } catch {
    return 'demo-session-user';
  }
}

/**
 * Retrieves the array of liked experience IDs from localStorage.
 */
export function getLikedExperienceIds(): string[] {
  try {
    const stored = localStorage.getItem(LIKED_EXP_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Persists the array of liked experience IDs to localStorage.
 */
export function saveLikedExperienceIds(ids: string[]): void {
  try {
    localStorage.setItem(LIKED_EXP_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error('Failed to save liked experience IDs', err);
  }
}

/**
 * Retrieves the array of helpful experience IDs from localStorage.
 */
export function getHelpfulExperienceIds(): string[] {
  try {
    const stored = localStorage.getItem(HELPFUL_EXP_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Persists the array of helpful experience IDs to localStorage.
 */
export function saveHelpfulExperienceIds(ids: string[]): void {
  try {
    localStorage.setItem(HELPFUL_EXP_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error('Failed to save helpful experience IDs', err);
  }
}

/**
 * Retrieves the array of reported experience IDs from localStorage.
 */
export function getReportedExperienceIds(): string[] {
  try {
    const stored = localStorage.getItem(REPORTED_EXP_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Persists the array of reported experience IDs to localStorage.
 */
export function saveReportedExperienceIds(ids: string[]): void {
  try {
    localStorage.setItem(REPORTED_EXP_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error('Failed to save reported experience IDs', err);
  }
}

/**
 * Retrieves the array of experience IDs submitted by this session from localStorage.
 */
export function getMyContributionIds(): string[] {
  try {
    const stored = localStorage.getItem(MY_CONTRIBUTIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Persists a new contribution ID to localStorage.
 */
export function addMyContributionId(id: string): void {
  try {
    const current = getMyContributionIds();
    if (!current.includes(id)) {
      const updated = [id, ...current];
      localStorage.setItem(MY_CONTRIBUTIONS_KEY, JSON.stringify(updated));
    }
  } catch (err) {
    console.error('Failed to add contribution ID', err);
  }
}
