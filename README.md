# BabySEA

AI-powered ASEAN market-expansion decision-support prototype for SME founders. Guided business profiling → deterministic AI market matching → side-by-side market comparison → an LLM-narrated Survival Verdict grounded only in structured, sourced data.

## Prerequisites

- **Node.js 20 LTS or newer** ([nodejs.org](https://nodejs.org))
- **npm** (bundled with Node)
- **Git**
- A **Gemini API key** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) — optional. Without one, the app still works end-to-end using its rules-based fallback reasoning engine; with one, the Survival Verdict and chat tabs are narrated live by Gemini.

---

## macOS setup

1. **Install Node** (skip if already installed):
   ```bash
   brew install node
   ```
   Or download the installer from [nodejs.org](https://nodejs.org).

2. **Clone the repo and install dependencies:**
   ```bash
   git clone https://github.com/iwin10s/babySEA.git
   cd babySEA
   npm install
   ```

3. **Set up your environment file:**
   ```bash
   cp .env.local.example .env.local
   ```
   Open `.env.local` and paste in your key:
   ```
   GEMINI_API_KEY=your-key-here
   ```

4. **Run the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Windows setup

1. **Install Node**: download and run the installer from [nodejs.org](https://nodejs.org) (choose the LTS version). This also installs npm and Git if you don't already have them — if you need Git separately, get it from [git-scm.com](https://git-scm.com).

2. **Clone the repo and install dependencies** (PowerShell or Command Prompt):
   ```powershell
   git clone https://github.com/iwin10s/babySEA.git
   cd babySEA
   npm install
   ```

3. **Set up your environment file:**
   ```powershell
   copy .env.local.example .env.local
   ```
   Open `.env.local` in a text editor and paste in your key:
   ```
   GEMINI_API_KEY=your-key-here
   ```

4. **Run the dev server:**
   ```powershell
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

> If `npm run dev` reports port 3000 is already in use, Next.js will automatically pick the next free port (e.g. 3001) — check the terminal output for the actual URL.

---

## Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server with hot reload |
| `npm run build` | Production build (also runs the TypeScript check) |
| `npm start` | Run the production build (run `npm run build` first) |
| `npm test` | Run the scoring-engine unit tests (Vitest) |

## Environment variables

| Variable | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Optional | Enables live LLM narration for the Survival Verdict and chat tabs. Without it, those features use a deterministic rules-based fallback so the app never breaks. |

**Never commit `.env` or `.env.local`** — both are git-ignored by default. If a real key ever ends up committed, treat it as compromised: rotate/revoke it in [Google AI Studio](https://aistudio.google.com/apikey) immediately, since removing it from git history afterward does not un-expose a key that was already pushed.

## Project structure

```
src/
├── app/            # Next.js pages + API routes (wizard, results, compare, market detail)
├── components/     # UI components (design system + feature-specific)
└── lib/
    ├── data/       # Structured market datasets (ingestion layer)
    ├── scoring/    # Deterministic weighted scoring engines
    └── reasoning/  # Gemini narration + rules-based fallback (AI reasoning layer)
```

Singapore's F&B dataset is built from verified facts; Thailand and Vietnam are clearly labeled illustrative estimates throughout the UI.
