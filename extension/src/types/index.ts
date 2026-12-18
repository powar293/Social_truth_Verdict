export type TruthVerdict = 'REAL' | 'SEMI-REAL' | 'FAKE' | 'UNVERIFIED';

export type MethodReality =
  | 'Actionable & Realistic'
  | 'Partially Practical'
  | 'Overhyped'
  | 'Impractical'
  | 'Insufficient Evidence';

export interface EvidenceSource {
  title: string;
  url: string;
  snippet?: string;
}

export interface RealityCheckResult {
  videoId: string;
  url: string;
  title: string;
  verdict: TruthVerdict;
  credibilityScore: number;
  scoreExplanation: string;
  creatorIntent: string[];
  methodReality: MethodReality;
  hiddenCatches: string[];
  claimsAnalyzed: string[];
  verifiedFacts: string[];
  contradictions: string[];
  unverifiedClaims: string[];
  evidence: EvidenceSource[];
  analysisMode: 'video_url' | 'transcript' | 'metadata_only';
  limitations: string[];
  cachedAt: string;
}

export interface VideoMetadata {
  videoId: string;
  url: string;
  title: string;
  channelName?: string;
  description?: string;
  transcript?: string;
}

export type AttentionState =
  | 'FOCUSED'
  | 'DRIFTING'
  | 'OVERLOADED'
  | 'INSUFFICIENT_DATA';

export interface ShortWatchEvent {
  videoId: string;
  title: string;
  channelName?: string;
  topic: string;
  isGoalRelated: boolean;
  durationSeconds: number;
  skippedQuickly: boolean;
  timestamp: number;
}

export interface TopicTransition {
  from: string;
  to: string;
  count: number;
  lastSeen: number;
}

export interface FocusTrackerState {
  dateKey: string;
  shortsWatched: number;
  activeSeconds: number;
  topicCounts: Record<string, number>;
  transitions: Record<string, TopicTransition>;
  recentEvents: ShortWatchEvent[];
  attentionState: AttentionState;
  lastInterventionAt: number;
  currentPatternReadout: string;
}

export interface UserSettings {
  onboardingCompleted: boolean;
  goals: string[];
  trackingEnabled: boolean;
  notificationsEnabled: boolean;
  theme: 'dark' | 'light';
  backendUrl: string;
}

export const DEFAULT_GOALS = [
  'Studying',
  'Programming',
  'AI & Technology',
  'Career Development',
  'Finance',
  'Entertainment',
  'General Learning',
];

export const DEFAULT_SETTINGS: UserSettings = {
  onboardingCompleted: false,
  goals: ['Studying', 'Programming'],
  trackingEnabled: true,
  notificationsEnabled: true,
  theme: 'dark',
  backendUrl: 'http://localhost:8000',
};
