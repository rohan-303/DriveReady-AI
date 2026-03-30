# DriveReady AI

DriveReady AI is a production-oriented MVP for a mobile attention-readiness experience built with Expo React Native and FastAPI. It uses short cognitive tasks to estimate attention-related driving readiness indicators, compare performance to a personal baseline, and present an interpretable readiness score with careful non-diagnostic language.

## Architecture Summary

The codebase is organized as a small monorepo:

- `apps/mobile`: Expo React Native client
- `apps/backend`: FastAPI backend, persistence, feature extraction, baseline logic, inference, and explanation orchestration
- `packages/contracts`: shared API/data contracts
- `packages/ui`: shared design tokens and helpers
- `docs`: architecture and implementation notes

The runtime path stays structured and auditable:

1. Mobile records raw task events locally.
2. Backend extracts behavioral features and compares them against a rolling baseline.
3. Structured inference computes readiness score, band, and contributors.
4. Explanation text is generated only from structured outputs.

## Product Boundaries

> This system estimates attention-related readiness indicators from short cognitive tasks. It does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.

## What This App Does / Does Not Do

What it does:

- Measures reaction stability, inhibitory control, and sustained attention
- Compares a session to a rolling personal baseline
- Produces a structured readiness score, sub-scores, and factor breakdown
- Uses an LLM only to explain structured results in careful non-diagnostic language

What it does not do:

- Diagnose medical conditions
- Determine legal fitness to drive
- Replace professional evaluation
- Use an LLM as the prediction engine

## Local Setup

### 1. Environment

Create a local `.env` from [.env.example](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\.env.example).

```bash
DRIVE_READY_ENV=development
DRIVE_READY_DATABASE_URL=sqlite:///./apps/backend/driveready.db
DRIVE_READY_JWT_SECRET=change-me
DRIVE_READY_OPENAI_API_KEY=
DRIVE_READY_OPENAI_MODEL=gpt-5-mini
```

`OPENAI_API_KEY` is optional for local demos. Without it, the explanation layer uses the safe structured fallback text path.

### 2. Backend install and run

```bash
cd apps/backend
python -m pip install -e .[dev]
python app/seed/demo_seed.py
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Useful backend scripts:

```bash
npm run dev
npm run seed
npm run test
```

### 3. Mobile install and run

```bash
cd apps/mobile
corepack pnpm install
corepack pnpm start
```

Useful mobile scripts:

```bash
corepack pnpm test -- --runInBand
corepack pnpm typecheck
```

### 4. Demo account

- Email: `demo@driveready.ai`
- Password: `Password123!`

## Demo / Seed Workflow

For a local presentation:

1. Start the backend and run the seed command.
2. Launch the Expo app with the backend running on `http://127.0.0.1:8000`.
3. Leave demo mode enabled in the app settings if you want network-safe fallback behavior.
4. Start a readiness check, complete the three short tasks, and let the processing screen resolve into Results.
5. Open Insights to show trend, reaction profile, contributor breakdown, and baseline comparison.

## Demo Script

Suggested live walkthrough:

1. Open Home and explain the product boundary: attention-readiness indicator, not diagnosis or legal fitness.
2. Start the one-minute check and narrate the three task types briefly.
3. Pause on Processing to explain the structured pipeline: raw events -> behavioral features -> baseline comparison -> prediction -> explanation.
4. On Results, highlight the score, band, subscores, baseline trend, and factor bars.
5. On Insights, show session history, reaction profile, and baseline comparison cards.
6. End in Profile/Settings to show demo mode and privacy-oriented defaults.

## Reviewer Checklist

- Backend starts and `/health` returns `ok`
- Demo seed user can authenticate
- A readiness session can be started and completed
- Results shows score, band, explanation, trend, and contributors
- Insights shows session history, reaction profile, and baseline comparison
- Demo fallback behaves safely when the backend is unavailable

## Test Commands

Backend:

```bash
cd apps/backend
python -m pytest app/tests -q
```

Frontend:

```bash
cd apps/mobile
node_modules\.bin\jest.cmd --runInBand
```

## Latest Test Results

Executed in this workspace:

- Backend: `7 passed in 0.46s`
- Frontend: `1 test suite passed, 3 tests passed`

## Troubleshooting

- `python -m pytest` may not resolve user-site tools on Windows
  Use the installed `pytest.exe` in `%APPDATA%\Python\Python311\Scripts` if needed.
- `pnpm` is not on PATH
  Use `corepack pnpm ...` from the mobile app folder.
- Expo dependency install fails on Windows because of a native postinstall
  This repo avoids the unused dependency that caused the failing Skia postinstall.
- Backend cannot start because `.env` is missing
  Copy values from [.env.example](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\.env.example) before running the API.
- No OpenAI key is configured
  Explanation generation falls back to the structured safe template path.

## Current implementation status

- Authenticated mobile session flow with secure token persistence and demo fallback
- Strict backend session lifecycle validation and duplicate-completion protection
- Premium Results and Insights presentation with upgraded charts and contributor visualization
- Structured feature extraction, baseline deltas, readiness inference, and explanation-only LLM layer
