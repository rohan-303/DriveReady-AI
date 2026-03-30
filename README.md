# DriveReady AI

DriveReady AI is a production-oriented MVP for a mobile attention-readiness experience built with Expo React Native and FastAPI. It uses short cognitive tasks to estimate attention-related driving readiness indicators, compare performance against a personal baseline, and present an interpretable readiness score with careful non-diagnostic language.

## What It Is
- A mobile-first pre-drive readiness experience
- A structured scoring system built from cognitive-task behavior
- A baseline-aware longitudinal assessment product concept
- An end-to-end portfolio project spanning mobile, backend, applied ML, UX, and product thinking

## What It Is Not
- Not a medical diagnosis tool
- Not a legal fitness-to-drive determination
- Not a crash-prediction system
- Not an LLM-scored black box

> This system estimates attention-related readiness indicators from short cognitive tasks. It does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.

## Key Features
- 3-task readiness check covering reaction timing, inhibitory control, and sustained attention
- Raw event logging from mobile to backend
- Structured feature extraction and baseline comparison
- Interpretable readiness score, risk band, subscores, and contributor evidence
- Signal-stability layer for session-quality / reliability framing
- Longitudinal history, trend summaries, and report-style session detail
- Explanation generation grounded in stored structured outputs
- Demo mode with seeded user and history for presentation use

## Architecture Snapshot
The codebase is organized as a monorepo:

- `apps/mobile`: Expo React Native client
- `apps/backend`: FastAPI backend, persistence, feature extraction, baseline logic, inference, and explanation orchestration
- `packages/contracts`: shared API/data contracts
- `packages/ui`: shared design tokens and helpers
- `docs`: architecture, case-study, review, and presentation-support material

Runtime flow:

1. Mobile records raw task events locally.
2. Backend extracts behavioral features from those events.
3. Features are compared against a rolling personal baseline.
4. Structured inference computes score, band, contributors, and signal stability.
5. Explanation text is generated only from the stored structured result.
6. Results and history are rendered in a mobile-first, interpretable UI.

## Repository Guide
- Architecture: [`docs/architecture.md`](./docs/architecture.md)
- System flow: [`docs/system-flow.md`](./docs/system-flow.md)
- Technical brief: [`docs/technical-brief.md`](./docs/technical-brief.md)
- Reviewer guide: [`docs/reviewer-guide.md`](./docs/reviewer-guide.md)
- Portfolio assets: [`docs/portfolio`](./docs/portfolio)
- Final positioning: [`docs/final-positioning`](./docs/final-positioning)

## Screens To Highlight
For a polished repo walkthrough or demo, capture:

- Onboarding boundary statement
- Home screen before the readiness check
- Active cognitive task
- Processing screen
- Results screen with score, stability, and contributors
- Insights / History report views

Suggested screenshot and release-asset plan:

- [`docs/readme-screenshot-plan.md`](./docs/readme-screenshot-plan.md)
- [`docs/github-repo-metadata.md`](./docs/github-repo-metadata.md)

## Local Setup

### 1. Environment
Create a local `.env` from [`.env.example`](./.env.example).

```bash
DRIVE_READY_ENV=development
DRIVE_READY_DATABASE_URL=sqlite:///./apps/backend/driveready.db
DRIVE_READY_JWT_SECRET=change-me
DRIVE_READY_OPENAI_API_KEY=
DRIVE_READY_OPENAI_MODEL=gpt-5-mini
```

`DRIVE_READY_OPENAI_API_KEY` is optional for local demos. Without it, the explanation layer uses the safe structured fallback path.

### 2. Backend install and run
```bash
cd apps/backend
python -m pip install -e .[dev]
python app/seed/demo_seed.py
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Mobile install and run
```bash
cd apps/mobile
corepack pnpm install
corepack pnpm start
```

### 4. Demo account
- Email: `demo@driveready.ai`
- Password: `Password123!`

## Demo Workflow
1. Start the backend and seed the demo user.
2. Launch the Expo app with the backend running.
3. Start a readiness check and complete the three short tasks.
4. Pause on Processing to explain the structured pipeline.
5. Use Results to show score, band, subscores, signal stability, and contributors.
6. Use Insights / History to show baseline-aware trends and report detail.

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
corepack pnpm typecheck
```

## Latest Validation
Executed in this workspace:

- Backend: `9 passed in 0.55s`
- Frontend: `1 test suite passed, 3 tests passed`
- Mobile typecheck: passed

## Current Status

### Production-like already
- cohesive mobile flow from onboarding through results and history
- authenticated backend session handling with lifecycle validation
- structured scoring pipeline with contributor extraction and signal stability
- explanation-only LLM integration
- baseline-aware longitudinal interpretation

### Demo-oriented
- seeded demo user/history path
- placeholder brand assets rather than final exported marketing assets
- no formal external validation dataset yet

## Troubleshooting
- If `pnpm` is not on PATH, use `corepack pnpm ...`
- If no OpenAI key is configured, explanations fall back to the deterministic grounded path
- If Expo Go fails on iPhone, ensure the project SDK matches Expo Go and start Metro with `--clear`
- If backend startup fails, confirm `.env` exists and the database URL is valid
