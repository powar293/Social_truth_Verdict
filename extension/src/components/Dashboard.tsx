import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Film, Sparkles, Target } from 'lucide-react';
import { AttentionState, FocusTrackerState } from '../types';
import { isTopicGoalRelated } from '../utils/focusHeuristics';
import { HabitNetwork } from './HabitNetwork';

interface DashboardProps {
  focusState: FocusTrackerState;
  goals: string[];
}

const STATE_META: Record<
  AttentionState,
  { label: string; color: string; bg: string; hint: string }
> = {
  FOCUSED: {
    label: 'Focused',
    color: 'var(--status-real)',
    bg: 'var(--status-real-soft)',
    hint: 'Your viewing aligns well with your goals.',
  },
  DRIFTING: {
    label: 'Drifting',
    color: 'var(--status-semi)',
    bg: 'var(--status-semi-soft)',
    hint: 'More off-goal Shorts than usual. A quick reset may help.',
  },
  OVERLOADED: {
    label: 'Overloaded',
    color: 'var(--status-fake)',
    bg: 'var(--status-fake-soft)',
    hint: 'Long continuous scrolling detected. Consider taking a break.',
  },
  INSUFFICIENT_DATA: {
    label: 'Warming Up',
    color: 'var(--status-unverified)',
    bg: 'var(--status-unverified-soft)',
    hint: 'Watch 3+ Shorts to see your attention state.',
  },
};

export const Dashboard: React.FC<DashboardProps> = ({ focusState, goals }) => {
  const [insightsOpen, setInsightsOpen] = useState(false);
  const meta = STATE_META[focusState.attentionState];
  const activeMins = Math.round(focusState.activeSeconds / 60);

  const { goalAlignmentPct, topicBars, maxTopicCount } = useMemo(() => {
    const entries = Object.entries(focusState.topicCounts).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, count]) => sum + count, 0);
    const goalCount = entries.reduce(
      (sum, [topic, count]) => (isTopicGoalRelated(topic, goals) ? sum + count : sum),
      0
    );
    const pct = total > 0 ? Math.round((goalCount / total) * 100) : 0;
    const maxCount = entries[0]?.[1] || 1;
    return {
      goalAlignmentPct: pct,
      topicBars: entries.slice(0, 5),
      maxTopicCount: maxCount,
    };
  }, [focusState.topicCounts, goals]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Primary Compact Card: Your Attention Today */}
      <section
        style={{
          padding: '14px',
          borderRadius: '12px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '-0.01em' }}>
            Your Attention Today
          </span>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: '9999px',
              fontSize: '11px',
              fontWeight: 700,
              color: meta.color,
              background: meta.bg,
            }}
          >
            {meta.label}
          </span>
        </div>

        {/* Goal Alignment Progress */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '12px',
              marginBottom: '6px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}>
              <Target size={13} />
              Goal Alignment
            </span>
            <span style={{ fontWeight: 700 }}>
              {focusState.shortsWatched > 0 ? `${goalAlignmentPct}%` : '—'}
            </span>
          </div>
          <div
            style={{
              height: '6px',
              borderRadius: '9999px',
              background: 'var(--bg-elevated)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${focusState.shortsWatched > 0 ? goalAlignmentPct : 0}%`,
                height: '100%',
                borderRadius: '9999px',
                background: meta.color,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {/* 2-Column Compact Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div
            style={{
              padding: '9px 10px',
              borderRadius: '8px',
              background: 'var(--bg-elevated)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Film size={15} color="var(--text-secondary)" />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.1 }}>
                {focusState.shortsWatched}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Shorts</div>
            </div>
          </div>

          <div
            style={{
              padding: '9px 10px',
              borderRadius: '8px',
              background: 'var(--bg-elevated)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Clock size={15} color="var(--text-secondary)" />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.1 }}>
                {activeMins}m
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Time Spent</div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          {meta.hint}
        </div>

        {/* Single "View Insights" Interaction */}
        <button
          onClick={() => setInsightsOpen((prev) => !prev)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Sparkles size={13} color="var(--accent-primary)" />
          <span>{insightsOpen ? 'Hide Insights' : 'View Insights'}</span>
          {insightsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </section>

      {/* Expanded Insights: Simple Horizontal Topic Bars + Habit Network */}
      {insightsOpen && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <section
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>
              Topics Watched Today
            </div>
            {topicBars.length === 0 ? (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                No topic data recorded yet today.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {topicBars.map(([topic, count]) => {
                  const widthPct = Math.max(8, Math.round((count / maxTopicCount) * 100));
                  const isGoal = isTopicGoalRelated(topic, goals);
                  return (
                    <div key={topic}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '11px',
                          marginBottom: '3px',
                        }}
                      >
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                          {topic}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>{count}</span>
                      </div>
                      <div
                        style={{
                          height: '5px',
                          borderRadius: '9999px',
                          background: 'var(--bg-elevated)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${widthPct}%`,
                            height: '100%',
                            borderRadius: '9999px',
                            background: isGoal ? 'var(--status-real)' : 'var(--accent-primary)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <HabitNetwork focusState={focusState} goals={goals} />
        </div>
      )}
    </div>
  );
};
