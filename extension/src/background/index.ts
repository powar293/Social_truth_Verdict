import { RealityCheckResult, ShortWatchEvent, VideoMetadata } from '../types';
import { classifyTopic, isTopicGoalRelated, recordShortEvent } from '../utils/focusHeuristics';
import {
  getCachedAnalysis,
  getFocusState,
  getSettings,
  saveFocusState,
  setCachedAnalysis,
} from '../utils/storage';

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'ANALYZE_SHORT') {
    handleAnalyzeShort(message.payload as VideoMetadata)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || 'Analysis failed' }));
    return true;
  }

  if (message?.type === 'RECORD_SHORT_WATCH') {
    handleRecordWatch(message.payload)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || 'Tracking failed' }));
    return true;
  }

  if (message?.type === 'OPEN_SIDEPANEL') {
    if (sender.tab?.windowId && chrome.sidePanel?.open) {
      chrome.sidePanel.open({ windowId: sender.tab.windowId }).catch(() => {});
    }
    sendResponse({ ok: true });
    return false;
  }

  return false;
});

async function handleAnalyzeShort(metadata: VideoMetadata): Promise<RealityCheckResult> {
  const cached = await getCachedAnalysis(metadata.videoId);
  if (cached) {
    return cached;
  }

  const settings = await getSettings();
  const baseUrl = settings.backendUrl.replace(/\/+$/, '');

  const response = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      video_id: metadata.videoId,
      url: metadata.url,
      title: metadata.title,
      channel_name: metadata.channelName || null,
      description: metadata.description || null,
      transcript: metadata.transcript || null,
    }),
  });

  if (!response.ok) {
    let detail = `Backend returned ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.detail) detail = errJson.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  const data = (await response.json()) as RealityCheckResult;
  await setCachedAnalysis(data);
  return data;
}

async function handleRecordWatch(payload: {
  videoId: string;
  title: string;
  channelName?: string;
  durationSeconds: number;
  skippedQuickly: boolean;
}) {
  const settings = await getSettings();
  if (!settings.trackingEnabled) {
    return { tracked: false, intervention: null };
  }

  const topic = classifyTopic(payload.title, payload.channelName, settings.goals);
  const isGoalRelated = isTopicGoalRelated(
    topic,
    settings.goals,
    payload.title,
    payload.channelName
  );

  const event: ShortWatchEvent = {
    videoId: payload.videoId,
    title: payload.title,
    channelName: payload.channelName,
    topic,
    isGoalRelated,
    durationSeconds: payload.durationSeconds,
    skippedQuickly: payload.skippedQuickly,
    timestamp: Date.now(),
  };

  const state = await getFocusState();
  const nextState = recordShortEvent(state, event);

  let intervention: { message: string } | null = null;
  const now = Date.now();
  const cooldownMs = 10 * 60 * 1000; // 10 minutes between interventions

  if (
    settings.notificationsEnabled &&
    now - nextState.lastInterventionAt > cooldownMs &&
    (nextState.attentionState === 'DRIFTING' || nextState.attentionState === 'OVERLOADED') &&
    nextState.shortsWatched >= 8
  ) {
    const mins = Math.max(1, Math.round(nextState.activeSeconds / 60));
    const goalLabel = settings.goals[0] || 'your main goal';
    intervention = {
      message: `You have watched ${nextState.shortsWatched} Shorts in ${mins} minutes (${nextState.attentionState.toLowerCase()}). Want to return to ${goalLabel}?`,
    };
    nextState.lastInterventionAt = now;
  }

  await saveFocusState(nextState);
  return { tracked: true, state: nextState, intervention };
}
