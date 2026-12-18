import { RealityCheckResult, VideoMetadata } from '../types';
import './content.css';

let currentVideoId: string | null = null;
let watchStartMs: number | null = null;
let activeAccumulatedMs = 0;
let lastTickMs: number | null = null;
let tickInterval: number | null = null;
let panelOpen = false;

function getShortsVideoId(urlStr: string): string | null {
  try {
    const u = new URL(urlStr);
    const match = u.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,})/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function extractShortMetadata(videoId: string): VideoMetadata {
  const activeRenderer =
    document.querySelector('ytd-reel-video-renderer[is-active]') || document;

  const titleEl =
    activeRenderer.querySelector('h2.ytd-reel-player-header-renderer yt-formatted-string') ||
    activeRenderer.querySelector('#overlay h2') ||
    document.querySelector('meta[name="title"]');

  const title =
    (titleEl?.textContent || titleEl?.getAttribute('content') || document.title || 'YouTube Short')
      .replace(' - YouTube', '')
      .trim();

  const channelEl =
    activeRenderer.querySelector('#channel-name a') ||
    activeRenderer.querySelector('ytd-channel-name a');
  const channelName = channelEl?.textContent?.trim() || undefined;

  return {
    videoId,
    url: `https://www.youtube.com/shorts/${videoId}`,
    title,
    channelName,
  };
}

function ensureFloatingButton() {
  if (document.getElementById('tv-floating-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'tv-floating-btn';
  btn.title = "Truth's Verdict — Reality Check this Short";
  btn.innerHTML = `<span class="tv-dot"></span><span>Reality Check</span>`;
  btn.addEventListener('click', onRealityCheckClick);
  document.body.appendChild(btn);
}

function removeFloatingUI() {
  document.getElementById('tv-floating-btn')?.remove();
  document.getElementById('tv-panel')?.remove();
  panelOpen = false;
}

function getOrCreatePanel(): HTMLElement {
  let panel = document.getElementById('tv-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'tv-panel';
    document.body.appendChild(panel);
  }
  panelOpen = true;
  return panel;
}

function renderLoading(panel: HTMLElement, stageText: string) {
  panel.innerHTML = `
    <div class="tv-header">
      <span class="tv-brand">Truth's Verdict</span>
      <button class="tv-close" id="tv-close-btn" aria-label="Close">✕</button>
    </div>
    <div class="tv-section">
      <div class="tv-label">Analyzing Short</div>
      <div style="margin-top:6px;color:#e5e7eb;">${escapeHtml(stageText)}</div>
    </div>
  `;
  panel.querySelector('#tv-close-btn')?.addEventListener('click', () => {
    panel.remove();
    panelOpen = false;
  });
}

function renderError(panel: HTMLElement, message: string) {
  panel.innerHTML = `
    <div class="tv-header">
      <span class="tv-brand">Truth's Verdict</span>
      <button class="tv-close" id="tv-close-btn" aria-label="Close">✕</button>
    </div>
    <div class="tv-section">
      <div class="tv-badge tv-badge-UNVERIFIED">UNAVAILABLE</div>
      <p style="margin-top:10px;color:#d1d5db;">${escapeHtml(message)}</p>
      <p class="tv-muted">Make sure the local backend is running on port 8000.</p>
    </div>
  `;
  panel.querySelector('#tv-close-btn')?.addEventListener('click', () => {
    panel.remove();
    panelOpen = false;
  });
}

function renderResult(panel: HTMLElement, res: RealityCheckResult) {
  const intentsHtml = res.creatorIntent
    .map((i) => `<span class="tv-chip">${escapeHtml(i)}</span>`)
    .join('');

  const catchesHtml =
    res.hiddenCatches.length > 0
      ? res.hiddenCatches.map((c) => `<li>${escapeHtml(c)}</li>`).join('')
      : '<li>No major hidden catches identified from available evidence.</li>';

  const evidenceHtml =
    res.evidence.length > 0
      ? res.evidence
          .map(
            (e) =>
              `<a class="tv-link" href="${escapeHtml(e.url)}" target="_blank" rel="noopener noreferrer">↗ ${escapeHtml(e.title)}</a>`
          )
          .join('')
      : '<div class="tv-muted">No external sources retrieved.</div>';

  panel.innerHTML = `
    <div class="tv-header">
      <span class="tv-brand">Truth's Verdict</span>
      <button class="tv-close" id="tv-close-btn" aria-label="Close">✕</button>
    </div>

    <div class="tv-verdict-row">
      <span class="tv-badge tv-badge-${escapeHtml(res.verdict)}">${escapeHtml(res.verdict)}</span>
      <span class="tv-score">Credibility: ${res.credibilityScore}/10</span>
    </div>

    <div class="tv-section">
      <div class="tv-label">Method Reality</div>
      <div>${escapeHtml(res.methodReality)}</div>
    </div>

    <div class="tv-section">
      <div class="tv-label">Hidden Catch</div>
      <ul class="tv-list">${catchesHtml}</ul>
    </div>

    <div class="tv-section">
      <div class="tv-label">Likely Creator Intent</div>
      <div class="tv-chips">${intentsHtml}</div>
    </div>

    <div class="tv-section">
      <div class="tv-label">Evidence & Sources</div>
      ${evidenceHtml}
    </div>

    <button class="tv-details-toggle" id="tv-toggle-details">Show Analysis Details</button>
    <div id="tv-details-body" style="display:none;margin-top:10px;">
      <div class="tv-section">
        <div class="tv-label">Score Basis</div>
        <div class="tv-muted">${escapeHtml(res.scoreExplanation)}</div>
      </div>
      <div class="tv-section">
        <div class="tv-label">Mode & Limitations</div>
        <div class="tv-muted">Mode: ${escapeHtml(res.analysisMode)}</div>
        ${res.limitations.map((l) => `<div class="tv-muted">• ${escapeHtml(l)}</div>`).join('')}
      </div>
    </div>
  `;

  panel.querySelector('#tv-close-btn')?.addEventListener('click', () => {
    panel.remove();
    panelOpen = false;
  });

  const toggleBtn = panel.querySelector('#tv-toggle-details') as HTMLButtonElement | null;
  const detailsBody = panel.querySelector('#tv-details-body') as HTMLElement | null;
  toggleBtn?.addEventListener('click', () => {
    if (!detailsBody || !toggleBtn) return;
    const isHidden = detailsBody.style.display === 'none';
    detailsBody.style.display = isHidden ? 'block' : 'none';
    toggleBtn.textContent = isHidden ? 'Hide Analysis Details' : 'Show Analysis Details';
  });
}

async function onRealityCheckClick() {
  if (!currentVideoId) return;
  if (panelOpen) {
    document.getElementById('tv-panel')?.remove();
    panelOpen = false;
    return;
  }

  const panel = getOrCreatePanel();
  const stages = [
    '1/4 Reading video information...',
    '2/4 Analyzing claims...',
    '3/4 Checking available evidence...',
    '4/4 Preparing the result...',
  ];
  let stageIdx = 0;
  renderLoading(panel, stages[0]);

  const stageTimer = window.setInterval(() => {
    stageIdx = Math.min(stageIdx + 1, stages.length - 1);
    if (panelOpen) renderLoading(panel, stages[stageIdx]);
  }, 1500);

  try {
    if (!chrome?.runtime?.sendMessage) {
      window.clearInterval(stageTimer);
      renderError(panel, 'Extension was reloaded. Please refresh this YouTube tab.');
      return;
    }
    const metadata = extractShortMetadata(currentVideoId);
    const response = await chrome.runtime.sendMessage({
      type: 'ANALYZE_SHORT',
      payload: metadata,
    });
    window.clearInterval(stageTimer);

    if (!response?.ok) {
      renderError(panel, response?.error || 'Failed to analyze Short.');
      return;
    }
    renderResult(panel, response.data as RealityCheckResult);
  } catch (err: unknown) {
    window.clearInterval(stageTimer);
    const msg = err instanceof Error ? err.message : 'Unexpected error.';
    renderError(panel, msg);
  }
}

function showInterventionToast(message: string) {
  document.getElementById('tv-intervention-toast')?.remove();
  const toast = document.createElement('div');
  toast.id = 'tv-intervention-toast';
  toast.className = 'tv-intervention';
  toast.innerHTML = `
    <div style="font-weight:600;margin-bottom:4px;">Focus Check</div>
    <div style="color:#d1d5db;">${escapeHtml(message)}</div>
    <div class="tv-intervention-actions">
      <button class="tv-btn-primary" id="tv-return-goal">Return to Goal</button>
      <button class="tv-btn-secondary" id="tv-continue">Continue</button>
      <button class="tv-btn-secondary" id="tv-dismiss">Dismiss</button>
    </div>
  `;
  document.body.appendChild(toast);

  toast.querySelector('#tv-return-goal')?.addEventListener('click', () => {
    toast.remove();
    window.location.href = 'https://www.youtube.com/';
  });
  toast.querySelector('#tv-continue')?.addEventListener('click', () => toast.remove());
  toast.querySelector('#tv-dismiss')?.addEventListener('click', () => toast.remove());
}

function flushCurrentShortWatch() {
  if (!currentVideoId || watchStartMs === null) return;
  const durationSeconds = Math.round(activeAccumulatedMs / 1000);
  if (durationSeconds < 1) return;

  const meta = extractShortMetadata(currentVideoId);
  chrome.runtime
    .sendMessage({
      type: 'RECORD_SHORT_WATCH',
      payload: {
        videoId: currentVideoId,
        title: meta.title,
        channelName: meta.channelName,
        durationSeconds,
        skippedQuickly: durationSeconds <= 3,
      },
    })
    .then((res) => {
      if (res?.ok && res?.data?.intervention?.message) {
        showInterventionToast(res.data.intervention.message);
      }
    })
    .catch(() => {});
}

function startActiveTimer() {
  if (tickInterval !== null) window.clearInterval(tickInterval);
  lastTickMs = Date.now();
  tickInterval = window.setInterval(() => {
    const now = Date.now();
    if (lastTickMs !== null && document.visibilityState === 'visible') {
      const video = document.querySelector('ytd-reel-video-renderer[is-active] video') as HTMLVideoElement | null;
      const isPlaying = video ? !video.paused && !video.ended : true;
      if (isPlaying) {
        activeAccumulatedMs += now - lastTickMs;
      }
    }
    lastTickMs = now;
  }, 1000);
}

function handleNavigation() {
  const nextId = getShortsVideoId(window.location.href);
  if (nextId === currentVideoId) return;

  if (currentVideoId) {
    flushCurrentShortWatch();
  }

  currentVideoId = nextId;
  activeAccumulatedMs = 0;
  watchStartMs = nextId ? Date.now() : null;

  if (nextId) {
    ensureFloatingButton();
    startActiveTimer();
    if (panelOpen) {
      document.getElementById('tv-panel')?.remove();
      panelOpen = false;
    }
  } else {
    removeFloatingUI();
    if (tickInterval !== null) {
      window.clearInterval(tickInterval);
      tickInterval = null;
    }
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Observe YouTube SPA navigation
window.addEventListener('yt-navigate-finish', handleNavigation);
window.addEventListener('popstate', handleNavigation);
window.addEventListener('beforeunload', flushCurrentShortWatch);

let lastHref = window.location.href;
const urlObserver = new MutationObserver(() => {
  if (window.location.href !== lastHref) {
    lastHref = window.location.href;
    handleNavigation();
  }
});
urlObserver.observe(document.body, { childList: true, subtree: true });

handleNavigation();
