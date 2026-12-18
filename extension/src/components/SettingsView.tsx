import React, { useState } from 'react';
import { DEFAULT_GOALS, UserSettings } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  onSave: (partial: Partial<UserSettings>) => Promise<void>;
  onClearData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSave,
  onClearData,
}) => {
  const [cleared, setCleared] = useState(false);
  const [customGoal, setCustomGoal] = useState('');

  const toggleGoal = (goal: string) => {
    const next = settings.goals.includes(goal)
      ? settings.goals.filter((g) => g !== goal)
      : [...settings.goals, goal];
    onSave({ goals: next });
  };

  const addCustomGoal = () => {
    const trimmed = customGoal.trim();
    if (!trimmed) return;
    if (!settings.goals.some((g) => g.toLowerCase() === trimmed.toLowerCase())) {
      onSave({ goals: [...settings.goals, trimmed] });
    }
    setCustomGoal('');
  };

  const allGoalChips = Array.from(new Set([...DEFAULT_GOALS, ...settings.goals]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div
        style={{
          padding: '12px',
          borderRadius: '10px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>Your Goals</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {allGoalChips.map((goal) => {
            const active = settings.goals.includes(goal);
            return (
              <button
                key={goal}
                onClick={() => toggleGoal(goal)}
                style={{
                  padding: '5px 9px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  border: active
                    ? '1px solid var(--accent-primary)'
                    : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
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
              padding: '6px 9px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              fontSize: '11px',
            }}
          />
          <button
            onClick={addCustomGoal}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--accent-primary)',
              color: '#fff',
              fontSize: '11px',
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
          padding: '12px',
          borderRadius: '10px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          fontSize: '12px',
        }}
      >
        <label style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
          <span>Smart Focus Tracking</span>
          <input
            type="checkbox"
            checked={settings.trackingEnabled}
            onChange={(e) => onSave({ trackingEnabled: e.target.checked })}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
          <span>Contextual Focus Nudges</span>
          <input
            type="checkbox"
            checked={settings.notificationsEnabled}
            onChange={(e) => onSave({ notificationsEnabled: e.target.checked })}
          />
        </label>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Theme</span>
          <select
            value={settings.theme}
            onChange={(e) => onSave({ theme: e.target.value as 'dark' | 'light' })}
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '4px 8px',
              fontSize: '12px',
            }}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>

      <div
        style={{
          padding: '12px',
          borderRadius: '10px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
          Data & Privacy
        </div>
        <button
          onClick={async () => {
            await onClearData();
            setCleared(true);
            setTimeout(() => setCleared(false), 2500);
          }}
          style={{
            width: '100%',
            padding: '8px',
            borderRadius: '8px',
            border: '1px solid var(--status-fake)',
            background: 'var(--status-fake-soft)',
            color: 'var(--status-fake)',
            fontWeight: 600,
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          {cleared ? 'Local Activity Cleared' : 'Clear All Local Activity & Cache'}
        </button>
      </div>
    </div>
  );
};
