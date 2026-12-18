import {
  DEFAULT_SETTINGS,
  FocusTrackerState,
  RealityCheckResult,
  UserSettings,
} from '../types';

const SETTINGS_KEY = 'tv_settings';
const FOCUS_KEY = 'tv_focus_state';
const CACHE_PREFIX = 'tv_analysis_';

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createEmptyFocusState(): FocusTrackerState {
  return {
    dateKey: getTodayKey(),
    shortsWatched: 0,
    activeSeconds: 0,
    topicCounts: {},
    transitions: {},
    recentEvents: [],
    attentionState: 'INSUFFICIENT_DATA',
    lastInterventionAt: 0,
    currentPatternReadout: 'Not enough activity data yet.',
  };
}

export async function getSettings(): Promise<UserSettings> {
  const res = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(res[SETTINGS_KEY] || {}) };
}

export async function saveSettings(partial: Partial<UserSettings>): Promise<UserSettings> {
  const current = await getSettings();
  const next = { ...current, ...partial };
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

export async function getFocusState(): Promise<FocusTrackerState> {
  const res = await chrome.storage.local.get(FOCUS_KEY);
  const stored = res[FOCUS_KEY] as FocusTrackerState | undefined;
  const today = getTodayKey();
  if (!stored || stored.dateKey !== today) {
    const fresh = createEmptyFocusState();
    await chrome.storage.local.set({ [FOCUS_KEY]: fresh });
    return fresh;
  }
  return stored;
}

export async function saveFocusState(state: FocusTrackerState): Promise<void> {
  await chrome.storage.local.set({ [FOCUS_KEY]: state });
}

export async function getCachedAnalysis(videoId: string): Promise<RealityCheckResult | null> {
  const key = `${CACHE_PREFIX}${videoId}`;
  const res = await chrome.storage.local.get(key);
  return (res[key] as RealityCheckResult) || null;
}

export async function setCachedAnalysis(result: RealityCheckResult): Promise<void> {
  const key = `${CACHE_PREFIX}${result.videoId}`;
  await chrome.storage.local.set({ [key]: result });
}

export async function clearAllUserData(): Promise<void> {
  const all = await chrome.storage.local.get(null);
  const keysToRemove = Object.keys(all).filter(
    (k) => k === FOCUS_KEY || k.startsWith(CACHE_PREFIX)
  );
  if (keysToRemove.length > 0) {
    await chrome.storage.local.remove(keysToRemove);
  }
  await saveFocusState(createEmptyFocusState());
}
