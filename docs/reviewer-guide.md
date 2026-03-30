# DriveReady AI Reviewer Guide

## Fast Navigation Map

### Mobile task engine

- [useTaskEngine.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\features\tasks\useTaskEngine.ts)
- [taskDefinitions.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\features\tasks\taskDefinitions.ts)

### Store and session flow

- [appStore.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\store\appStore.ts)
- [api.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\lib\api.ts)
- [sessionRecovery.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\lib\sessionRecovery.ts)
- [authStorage.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\lib\authStorage.ts)

### Backend routes

- [auth.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\auth.py)
- [sessions.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\sessions.py)
- [users.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\users.py)
- [baseline.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\baseline.py)
- [settings.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\settings.py)
- [explanations.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\explanations.py)

### Feature extraction

- [feature_extraction.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\ml\feature_extraction.py)

### Baseline logic

- [baseline.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\ml\baseline.py)

### Inference logic

- [inference.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\ml\inference.py)

### Explanation pipeline

- [session_pipeline.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\services\session_pipeline.py)
- [explanations.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\services\explanations.py)

### Session validation / integrity

- [session_validation.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\services\session_validation.py)
- [dependencies.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\dependencies.py)

## Suggested Review Order

1. Read [docs/system-flow.md](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\docs\system-flow.md)
2. Inspect the mobile task engine and store orchestration
3. Review session lifecycle routes and validation
4. Review feature extraction, baseline, and inference
5. Review explanation service and final UI screens

## If You Only Have 10 Minutes

- Open [README.md](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\README.md)
- Read [docs/technical-brief.md](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\docs\technical-brief.md)
- Skim [useTaskEngine.ts](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\mobile\src\features\tasks\useTaskEngine.ts)
- Skim [sessions.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\api\routes\sessions.py)
- Skim [inference.py](C:\Users\rohan\OneDrive%20-%20u1k1\Documents\New%20project\apps\backend\app\ml\inference.py)

## Current Status

### Production-like already

- authenticated session flow
- strict backend lifecycle validation
- structured feature extraction and scoring
- explanation-only LLM usage
- polished results and insights surfaces
- passing backend and store-level frontend tests

### Demo-only / seeded behavior

- seeded demo user and seeded demo history
- fallback explanation template path when no OpenAI key is configured
- placeholder brand assets are documented but not final image exports

### Remaining technical debt

- structured inference is MVP-stage and should be calibrated with stronger data
- UI tests are currently focused on store orchestration rather than full rendered flows
- app icon/splash files are prepared conceptually, not finalized as image assets
