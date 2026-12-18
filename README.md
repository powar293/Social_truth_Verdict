<div align="center">

# Truth's Verdict

### *Don't just watch. Understand what you watch.*

A lightweight Chrome extension + AI fact-checking assistant for **YouTube Shorts** that helps you spot misleading claims in one click and stay mindful of your attention.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest%20V3-7c5cff?style=flat-square&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![Privacy First](https://img.shields.io/badge/Privacy-Local%20Storage-10b981?style=flat-square)](#privacy--control)

</div>

---

## The Problem

Short-form video is built for speed, not truth:
- **Half-truths & hype**: *"Pass this exam for a guaranteed ₹20L package"* or *"Use this one trick to double your money."* The hook is catchy, while the conditions and risks are left out.
- **Passive scrolling**: You open YouTube to learn something for 5 minutes and look up 30 minutes later wondering where the time went.

## Our Solution

**Truth's Verdict** works quietly alongside your normal YouTube Shorts experience without getting in the way:

| Feature | What It Does | Why It Matters |
| :--- | :--- | :--- |
| **On-Demand Reality Check** | Click the floating **Reality Check** button beside any Short to get a structured breakdown in seconds. | Separates **REAL**, **SEMI-REAL**, **FAKE**, and **UNVERIFIED** claims with grounded sources. |
| **Hidden Catch & Intent** | Highlights 1–3 missing conditions and likely creator patterns (e.g., Clickbait, Lead Funnel, Educational). | Helps you see *why* a video was framed a certain way. |
| **Your Attention Today** | Tracks Shorts watched, active time, and **Goal Alignment (%)** locally in your browser. | Shows whether you are **Focused**, **Drifting**, or **Overloaded** at a glance. |
| **Habit Network** | Visualizes how your watched topics connect over a session inside **View Insights**. | Makes repeated scrolling loops easy to spot. |

---

## Screenshots

### 1. On-Demand Reality Check Output
![Reality Check Output](docs/screenshots/reality-check-output.jpg)

### 2. Contextual Focus Check on YouTube Shorts
![Focus Check Nudge](docs/screenshots/focus-check-nudge.jpg)

### 3. Your Attention Today Dashboard
![Your Attention Today Dashboard](docs/screenshots/attention-dashboard.jpg)

### 4. Real-Time Insights & Habit Network
![Real-Time Insights & Habit Network](docs/screenshots/insights-habit-network.png)

### 5. Protecting Students from Misleading "Free Govt Course" Claims
![Student Course Reality Check](docs/screenshots/reality-check-student-course.png)

---

## How It Works

```mermaid
flowchart LR
    A[Watch YouTube Short] --> B{Click Reality Check?}
    B -- Yes --> C[Extract URL, Title & Captions]
    C --> D[FastAPI + Gemini + Search Grounding]
    D --> E[Verdict, Score 1-10, Hidden Catch & Sources]
    B -- No --> F[Local Focus Tracker]
    F --> G[Your Attention Today + Habit Network]
```

---

## Real-World Use Cases

- **Students & Exam Aspirants**: Verify viral study hacks, syllabus rumors, and guaranteed-salary claims before acting on them.
- **Career & Personal Finance**: Spot lead-generation funnels and unrealistic income promises in 5 seconds.
- **Intentional Browsing**: Set your learning goals (e.g., *Programming*, *Studying*, *AI & Technology*) and get a gentle, dismissible nudge only when you start drifting.

---

## Quick Start

### 1. Start the Backend (FastAPI + Gemini)
```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
```
Add your Google AI Studio key to `backend/.env`:
```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```
Run the server:
```powershell
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Build & Load the Chrome Extension
```powershell
cd extension
npm install
npm run build
```
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right)
3. Click **Load unpacked** and select `extension/dist`
4. Open any YouTube Short (`https://www.youtube.com/shorts/...`) and click **Reality Check**

---

## Privacy & Control

Your attention data belongs to you:
- **Zero invasive tracking**: No camera, microphone, keystroke, or full browsing history collection.
- **Local-first**: Focus stats and cached verdicts are stored in `chrome.storage.local`.
- **Full control**: Pause tracking or clear all local data anytime in **Settings**.
- **On-demand AI**: Video analysis only runs when you explicitly click **Reality Check**.

---

## Testing

- **Backend**: `cd backend && python -m pytest -v`
- **Extension**: `cd extension && npm test`

---

<div align="center">
If you find Truth's Verdict helpful, consider giving this repository a ⭐!
</div>
