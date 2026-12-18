# Truth's Verdict

**Don't just watch. Understand what you watch.**

Truth's Verdict is a Chrome extension for YouTube Shorts that does two things without getting in your way:
1. **Reality Check**: One click beside any Short to see if a claim holds up, what the creator is likely trying to do, and what important details were left out.
2. **Attention Tracker**: Quietly tracks how many Shorts you watch, how long you spend, and whether you're sticking to your goals or drifting into random scrolling.

---

## Why I built this

YouTube Shorts is full of 30-second advice like *"Pass this exam and get a ₹20 lakh package"* or *"Use this one trick to double your money."* Most of the time, the hook is half-true and the catch is buried. At the same time, it's easy to open YouTube to learn something and look up 25 minutes later wondering where the time went.

Truth's Verdict gives you a quick second opinion when you want one, and a simple mirror for your attention when you need it.

---

## What it does

### 1. On-Demand Reality Check
While watching any YouTube Short, click the floating **Reality Check** button in the bottom-right corner. You get a compact breakdown in a few seconds:
- **Truth Verdict**: `REAL`, `SEMI-REAL`, `FAKE`, or `UNVERIFIED`
- **Credibility Score (1–10)**: Based on evidence quality and completeness
- **Method Reality**: Whether the advice is actually practical or overhyped
- **Hidden Catch**: 1–3 short points on what the video skipped or assumed
- **Likely Creator Intent**: e.g., Genuine Information, Clickbait, Lead Generation
- **Evidence**: Links to grounded sources when available

### 2. Your Attention Today
Open the extension popup anytime to see:
- **Goal Alignment (%)**: How much of your Shorts watching matches the goals you picked
- **Shorts Watched & Time Spent**: Simple daily totals
- **Attention State**: `Focused`, `Drifting`, or `Overloaded`
- **View Insights**: Expands to show horizontal topic bars and a **Habit Network** mapping how your topics connect

---

## Real-World Use Cases

- **Students & Exam Prep**: Check viral study hacks, syllabus rumors, or guaranteed-salary claims before trusting them.
- **Career & Finance**: Spot lead-generation funnels and unrealistic income promises in 5 seconds.
- **Mindful Browsing**: Notice when a 5-minute break turns into 20 off-topic Shorts, with gentle, dismissible nudges.

---

## How to Run It Locally

### 1. Start the Backend (FastAPI + Gemini)
```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
```
Open `backend/.env` and add your Google AI Studio API key:
```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```
Then start the server:
```powershell
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Build & Load the Chrome Extension
```powershell
cd extension
npm install
npm run build
```
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top-right)
3. Click **Load unpacked** and select `extension/dist`
4. Open any YouTube Short (`https://www.youtube.com/shorts/...`) and click **Reality Check**

---

## Privacy

- No camera, microphone, keystroke, or full browsing history tracking.
- Your focus stats and cached verdicts stay in your browser's local storage (`chrome.storage.local`).
- You can pause tracking or clear all local data anytime in **Settings**.

---

## Tests

- **Backend**: `cd backend && python -m pytest -v`
- **Extension**: `cd extension && npm test`
