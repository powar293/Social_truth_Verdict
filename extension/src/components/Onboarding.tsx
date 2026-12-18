import React, { useState } from 'react';
import { DEFAULT_GOALS, UserSettings } from '../types';

interface OnboardingProps {
  initialSettings: UserSettings;
  onComplete: (updated: UserSettings) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ initialSettings, onComplete }) => {
  const [selectedGoals, setSelectedGoals] = useState<string[]>(initialSettings.goals);
  const [customGoal, setCustomGoal] = useState('');
  const [trackingEnabled, setTrackingEnabled] = useState<boolean>(
    initialSettings.trackingEnabled
  );

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const addCustomGoal = () => {
    const trimmed = customGoal.trim();
    if (!trimmed) return;
    if (!selectedGoals.some((g) => g.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedGoals((prev) => [...prev, trimmed]);
    }
    setCustomGoal('');
  };

  const allGoalChips = Array.from(new Set([...DEFAULT_GOALS, ...selectedGoals]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div>
        <h2 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>Welcome to Truth's Verdict</h2>
        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
          "Don't Just Watch. Understand What You Watch." Fact-check YouTube Shorts on demand and
          understand your scrolling habits.
        </p>
      </div>

      <div>
        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          Select your learning or focus goals:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {allGoalChips.map((goal) => {
            const active = selectedGoals.includes(goal);
            return (
              <button
                key={goal}
                onClick={() => toggleGoal(goal)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  border: active
                    ? '1px solid var(--accent-primary)'
                    : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              >
                {goal}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
          <input
            type="text"
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomGoal()}
            placeholder="Add custom goal (e.g. Python)"
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '12px',
            }}
          />
          <button
            onClick={addCustomGoal}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--accent-primary)',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Add
          </button>
        </div>
      </div>

      <div
        style={{
          padding: '10px 12px',
          borderRadius: '10px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          fontSize: '12px',
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: '4px' }}>Privacy First</div>
        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          No camera, microphone, or keystroke tracking. Activity stays in your browser's local
          storage. AI analysis only runs when you click Reality Check.
        </div>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '10px',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={trackingEnabled}
            onChange={(e) => setTrackingEnabled(e.target.checked)}
          />
          <span>Enable Smart Focus Tracker</span>
        </label>
      </div>

      <button
        onClick={() =>
          onComplete({
            ...initialSettings,
            goals: selectedGoals,
            trackingEnabled,
            onboardingCompleted: true,
          })
        }
        style={{
          padding: '10px',
          borderRadius: '8px',
          border: 'none',
          background: 'var(--accent-primary)',
          color: '#fff',
          fontWeight: 600,
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        Get Started
      </button>
    </div>
  );
};
