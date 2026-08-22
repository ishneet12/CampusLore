export type CategoryType =
  | 'Academics'
  | 'Courses'
  | 'Exams'
  | 'Assignments'
  | 'Projects'
  | 'Hackathons'
  | 'Internships'
  | 'Clubs'
  | 'Campus Life'
  | 'Hostel'
  | 'Placements'
  | 'College Processes';

export type DifficultyLevel = 'Low' | 'Medium' | 'High';

export interface ExtractedInsights {
  subject: string;
  difficulty: DifficultyLevel;
  commonChallenge: string;
  recommendedPrep: string;
  commonMistake: string;
  keyAdvice: string;
  usefulResources: string[];
  experienceType: string;
  tags: string[];
}

export type ExtractedInsight = ExtractedInsights;

export interface StudentExperience {
  id: string;
  authorName?: string;
  isAnonymous: boolean;
  authorCourse: string; // e.g. "MCA", "B.Tech CSE", "M.Tech"
  authorYear: number; // 1, 2, 3, 4
  authorSemester: number; // 1 to 8
  subject: string; // e.g. "DBMS", "DSA", "Java", "Hackathons"
  situation: string; // e.g. "Preparing for midterm lab and final project"
  content: string;
  whatWentWell?: string;
  whatWentWrong?: string;
  wishKnewEarlier?: string;
  advice: string;
  resourceLinks?: string[];
  category: CategoryType;
  dateSubmitted: string;
  upvotes: number;
  helpfulCount: number;
  qualityScore: number;
  contributorSessionId?: string;
  extractedInsights: ExtractedInsights;
}

export interface ConsensusPattern {
  id: string;
  subject: string;
  insight: string;
  supportCount: number;
  totalReports: number;
  percentage: number;
  confidenceLevel: 'Strong Student Consensus' | 'Moderate Evidence' | 'Limited Evidence';
  category: string;
  supportingQuotes: string[];
  explanation: string;
}

export interface ConflictAlert {
  id: string;
  subject: string;
  issue: string;
  reportA: {
    statement: string;
    context: string;
    studentCount: number;
  };
  reportB: {
    statement: string;
    context: string;
    studentCount: number;
  };
  possibleExplanation: string;
  officialAdvice: string;
}

export interface SubjectHandoverInsight {
  subject: string;
  difficulty: DifficultyLevel;
  consensusAdvice: string[];
  commonChallenges: string[];
  commonMistakes: string[];
  recommendedPreparation: string[];
  usefulResources: string[];
  confidenceScore: number; // percentage
  conflictNote?: string;
}

export interface HandoverReport {
  id: string;
  course: string;
  year: number;
  semester: number;
  subjects: string[];
  interests: string[];
  situation: string;
  dateGenerated: string;
  subjectInsights: SubjectHandoverInsight[];
  generalAdvice: string[];
  timeManagementRoadmap: string[];
  officialVerificationReminder: string;
}

export interface HandoverRequest {
  course: string;
  year: number;
  semester: number;
  subjects: string[];
  interests: string[];
  situation: string;
}

export interface AIChatResponse {
  query: string;
  shortAnswer: string;
  aggregatedInsights: string[];
  commonAdvice: string[];
  commonMistakes: string[];
  conflictingExperiences?: string[];
  evidenceCount: number;
  confidenceLevel: 'Strong Student Consensus' | 'Moderate Evidence' | 'Limited Evidence';
  sampleSizeText: string;
  officialDisclaimer: string;
  relatedTopics: string[];
  matchingExperiences?: StudentExperience[];
}

export type WishCategoryType =
  | 'Academics'
  | 'Technical Skills'
  | 'Opportunities'
  | 'Time Management'
  | 'Campus Life'
  | 'Internships'
  | 'Hackathons'
  | 'Placements'
  | 'Projects';

export interface WishIKnewItem {
  id: string;
  category: WishCategoryType;
  quote: string;
  course: string;
  semester: number;
  year: number;
  impactScore: number;
  authorLabel: string;
  relatedSubject?: string;
  subject?: string;
  context?: string;
  authorBatch?: string;
  helpfulCount: number;
  upvotes?: number;
}

export type WishTheyKnewItem = WishIKnewItem;

export interface OfficialNotice {
  id: string;
  title: string;
  department: string;
  subject?: string;
  summary: string;
  officialUrl?: string;
  lastUpdated: string;
  category: string;
}
