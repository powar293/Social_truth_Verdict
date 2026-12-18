import React, { useEffect, useState } from 'react';
import { Activity, Settings, ShieldCheck } from 'lucide-react';
import { FocusTrackerState, UserSettings } from '../types';
import {
  clearAllUserData,
  createEmptyFocusState,
  getFocusState,
  getSettings,
  saveSettings,
} from '../utils/storage';
import { Dashboard } from './Dashboard';
import { Onboarding } from './Onboarding';
import { SettingsView } from './SettingsView';

type Tab = 'dashboard' | 'settings';

export const AppShell: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [focusState, setFocusState] = useState<FocusTrackerState>(createEmptyFocusState());
  const [tab, setTab] = useState<Tab>('dashboard');

  useEffect(() => {
    Promise.all([getSettings(), getFocusState()]).then(([s, f]) => {
      setSettings(s);
      setFocusState(f);
      document.documentElement.setAttribute('data-theme', s.theme);
    });

    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName !== 'local') return;
      if (changes.tv_focus_state?.newValue) {
        setFocusState(changes.tv_focus_state.newValue as FocusTrackerState);
      }
      if (changes.tv_settings?.newValue) {
        const nextSettings = changes.tv_settings.newValue as UserSettings;
        setSettings(nextSettings);
        document.documentElement.setAttribute('data-theme', nextSettings.theme);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  if (!settings) {
    return <div style={{ padding: '16px', fontSize: '13px' }}>Loading...</div>;
  }

  const handleSaveSettings = async (partial: Partial<UserSettings>) => {
    const updated = await saveSettings(partial);
    setSettings(updated);
    document.documentElement.setAttribute('data-theme', updated.theme);
  };

  const handleClearData = async () => {
    await clearAllUserData();
    setFocusState(createEmptyFocusState());
  };

  return (
    <div
      style={{
        width: compact ? '380px' : '100%',
        minHeight: compact ? '480px' : '100vh',
        padding: '14px',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
          paddingBottom: '10px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--accent-primary)" />
          <span style={{ fontWeight: 700, fontSize: '14px' }}>Truth's Verdict</span>
        </div>
        {settings.onboardingCompleted && (
          <nav style={{ display: 'flex', gap: '4px' }}>
            {(
              [
                { id: 'dashboard', icon: Activity, label: 'Attention' },
                { id: 'settings', icon: Settings, label: 'Settings' },
              ] as const
            ).map(({ id, icon: Icon, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 8px',
                    borderRadius: '7px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    background: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {!settings.onboardingCompleted ? (
        <Onboarding
          initialSettings={settings}
          onComplete={(updated) => handleSaveSettings(updated)}
        />
      ) : tab === 'dashboard' ? (
        <Dashboard focusState={focusState} goals={settings.goals} />
      ) : (
        <SettingsView
          settings={settings}
          onSave={handleSaveSettings}
          onClearData={handleClearData}
        />
      )}
    </div>
  );
};
