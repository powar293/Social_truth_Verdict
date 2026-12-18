import { describe, expect, it } from 'vitest';
import {
  classifyTopic,
  deriveAttentionState,
  recordShortEvent,
} from './focusHeuristics';
import { createEmptyFocusState } from './storage';

describe('focusHeuristics', () => {
  it('classifies programming and finance titles accurately', () => {
    expect(classifyTopic('Learn Python async in 60 seconds')).toBe('Programming');
    expect(classifyTopic('Earn 20 lakh salary with this stock trick')).toBe('Finance');
  });

  it('returns INSUFFICIENT_DATA when fewer than 3 shorts are watched', () => {
    const state = createEmptyFocusState();
    expect(deriveAttentionState(state)).toBe('INSUFFICIENT_DATA');
  });

  it('transitions to DRIFTING when off-goal ratio is high', () => {
    let state = createEmptyFocusState();
    for (let i = 0; i < 4; i++) {
      state = recordShortEvent(state, {
        videoId: `vid_${i}`,
        title: 'Funny prank meme',
        topic: 'Entertainment',
        isGoalRelated: false,
        durationSeconds: 20,
        skippedQuickly: false,
        timestamp: Date.now() + i * 1000,
      });
    }
    expect(state.attentionState).toBe('DRIFTING');
    expect(state.shortsWatched).toBe(4);
  });
});
