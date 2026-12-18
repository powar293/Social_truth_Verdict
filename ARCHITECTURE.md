# Architecture — Truth's Verdict

## System Overview
- **Chrome Extension (`extension/`)**:
  - `src/content/index.ts`: Observes YouTube SPA navigation (`yt-navigate-finish`, `MutationObserver`), injects the floating Reality Check button and compact verdict panel, and tracks active playback time using `document.visibilityState` and `<video>` playback state.
  - `src/background/index.ts`: Service worker handling `ANALYZE_SHORT` (with `chrome.storage.local` caching by `videoId`) and `RECORD_SHORT_WATCH` (updating `FocusTrackerState` and triggering non-intrusive focus nudges).
  - `src/components/`: React UI for Onboarding, Focus Dashboard (`recharts`), Behavioral Habit Network (`@xyflow/react`), and Settings.
- **Backend (`backend/`)**:
  - `POST /api/analyze`: Validates YouTube URLs (SSRF protection), applies per-IP rate limiting, fetches captions via `youtube-transcript-api` if available, and calls Gemini (`gemini-2.5-flash` via `google-genai`) with Google Search grounding and structured JSON output.
  - `GET /api/health`: Service availability check.

## Privacy & Security
- No camera, microphone, keystroke, or full browsing history tracking.
- All focus activity and cached verdicts stay in `chrome.storage.local` and can be cleared anytime in Settings.
- Gemini API keys are kept strictly in `backend/.env` and never exposed to the extension.
