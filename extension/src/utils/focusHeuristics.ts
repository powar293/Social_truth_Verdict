import { AttentionState, FocusTrackerState, ShortWatchEvent } from '../types';

const TOPIC_KEYWORDS: Record<string, string[]> = {
  'Programming': ['code', 'coding', 'python', 'javascript', 'react', 'typescript', 'developer', 'software', 'api', 'git', 'bug', 'algorithm'],
  'AI & Technology': ['ai', 'gpt', 'gemini', 'llm', 'machine learning', 'tech', 'gadget', 'iphone', 'android', 'robot', 'automation'],
  'Studying': ['study', 'exam', 'upsc', 'jee', 'neet', 'notes', 'revision', 'math', 'physics', 'science', 'lecture', 'college', 'degree'],
  'Career Development': ['job', 'interview', 'resume', 'salary', 'career', 'hiring', 'internship', 'linkedin', 'promotion', 'freelance'],
  'Finance': ['money', 'stock', 'crypto', 'invest', 'mutual fund', 'tax', 'rich', 'income', 'lakh', 'crore', 'trading', 'finance'],
  'Entertainment': ['funny', 'comedy', 'meme', 'prank', 'dance', 'song', 'music', 'movie', 'gaming', 'vlog', 'challenge', 'reaction'],
};

export function classifyTopic(
  title: string,
  channelName?: string,
  customGoals: string[] = []
): string {
  const text = `${title} ${channelName || ''}`.toLowerCase();

  // Check user's custom goals first (e.g. "Python", "UPSC")
  for (const goal of customGoals) {
    const g = goal.trim().toLowerCase();
    if (g && text.includes(g)) {
      return goal.trim();
    }
  }

  let bestTopic = 'Other';
  let bestScore = 0;

  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }
  return bestTopic;
}

export function isTopicGoalRelated(
  topic: string,
  goals: string[],
  title?: string,
  channelName?: string
): boolean {
  if (goals.length === 0) return false;
  const topicLower = topic.toLowerCase();
  if (goals.some((g) => g.trim().toLowerCase() === topicLower)) {
    return true;
  }
  if (title || channelName) {
    const text = `${title || ''} ${channelName || ''}`.toLowerCase();
    return goals.some((g) => {
      const trimmed = g.trim().toLowerCase();
      return trimmed.length > 0 && text.includes(trimmed);
    });
  }
  return false;
}

export function deriveAttentionState(state: FocusTrackerState): AttentionState {
  if (state.shortsWatched < 3 || state.activeSeconds < 45) {
    return 'INSUFFICIENT_DATA';
  }

  const recent = state.recentEvents.slice(-10);
  const offGoalCount = recent.filter((e) => !e.isGoalRelated).length;
  const offGoalRatio = recent.length > 0 ? offGoalCount / recent.length : 0;

  let topicSwitches = 0;
  for (let i = 1; i < recent.length; i++) {
    if (recent[i].topic !== recent[i - 1].topic) {
      topicSwitches += 1;
    }
  }

  const quickSkips = recent.filter((e) => e.skippedQuickly).length;

  // OVERLOADED: excessive continuous scrolling, high switching, or rapid skipping
  if (
    (state.shortsWatched >= 18 && offGoalRatio >= 0.6) ||
    (topicSwitches >= 6 && quickSkips >= 4) ||
    state.activeSeconds >= 1200 && offGoalRatio >= 0.7
  ) {
    return 'OVERLOADED';
  }

  // DRIFTING: increasing unrelated content or repeated topic switching
  if (offGoalRatio >= 0.45 || topicSwitches >= 4) {
    return 'DRIFTING';
  }

  return 'FOCUSED';
}

export function buildPatternReadout(state: FocusTrackerState): string {
  if (state.shortsWatched < 3) {
    return 'Not enough activity data yet.';
  }

  const entries = Object.entries(state.topicCounts).sort((a, b) => b[1] - a[1]);
  const topTopic = entries[0]?.[0] || 'General';
  const mins = Math.max(1, Math.round(state.activeSeconds / 60));

  if (state.attentionState === 'OVERLOADED') {
    return `${topTopic} → ${state.shortsWatched} Shorts in ${mins}m → High Switching / Overloaded`;
  }
  if (state.attentionState === 'DRIFTING') {
    return `${topTopic} → ${state.shortsWatched} Shorts → Drifting from goals`;
  }
  return `${topTopic} → ${state.shortsWatched} Shorts in ${mins}m → Focused`;
}

export function recordShortEvent(
  state: FocusTrackerState,
  event: ShortWatchEvent
): FocusTrackerState {
  const prevEvent = state.recentEvents[state.recentEvents.length - 1];
  const nextTransitions = { ...state.transitions };

  if (prevEvent && prevEvent.topic !== event.topic) {
    const key = `${prevEvent.topic} -> ${event.topic}`;
    const existing = nextTransitions[key];
    nextTransitions[key] = {
      from: prevEvent.topic,
      to: event.topic,
      count: (existing?.count || 0) + 1,
      lastSeen: event.timestamp,
    };
  }

  const nextTopicCounts = {
    ...state.topicCounts,
    [event.topic]: (state.topicCounts[event.topic] || 0) + 1,
  };

  const nextRecent = [...state.recentEvents, event].slice(-30);
  const nextState: FocusTrackerState = {
    ...state,
    shortsWatched: state.shortsWatched + 1,
    activeSeconds: state.activeSeconds + Math.round(event.durationSeconds),
    topicCounts: nextTopicCounts,
    transitions: nextTransitions,
    recentEvents: nextRecent,
  };

  nextState.attentionState = deriveAttentionState(nextState);
  nextState.currentPatternReadout = buildPatternReadout(nextState);
  return nextState;
}
