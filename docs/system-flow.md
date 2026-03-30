# DriveReady AI System Flow

## Architecture Diagram

```mermaid
flowchart TD
    A["Mobile App\n(Expo / React Native)"] --> B["Onboarding + Home"]
    B --> C["Task Engine\nReaction / Go-No-Go / Sustained Attention"]
    C --> D["Raw Trial Events\nlocal capture + staging"]
    D --> E["Backend API\nFastAPI session routes"]
    E --> F["Persistence Layer\nusers / sessions / trial_events"]
    E --> G["Feature Extraction\nbehavioral metrics"]
    G --> H["Baseline Engine\nrolling personal baseline"]
    H --> I["Structured Inference\nscore / band / contributors"]
    I --> J["Explanation Payload\nstructured-only summary"]
    J --> K["LLM Explanation Layer\nexplanation only"]
    I --> L["Prediction Snapshot"]
    K --> M["Results API Response"]
    L --> M
    M --> N["Results + Insights UI\nscore / trends / factors / explanation"]
```

## End-to-End Flow

### 1. Onboarding

- The user learns that DriveReady AI estimates attention-related readiness indicators only.
- The app states that it does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.
- Consent/privacy expectations and baseline framing are introduced before regular use.

### 2. Readiness Check

- The user starts a session from Home.
- The mobile client creates a backend session via `POST /sessions/start`.
- The task engine runs three short tasks in sequence:
  - reaction time / vigilance
  - go / no-go inhibitory control
  - sustained attention

### 3. Event Logging

- The mobile task engine captures trial-level events locally with timing and correctness metadata.
- Events include:
  - `response`
  - `timeout`
  - `false_start`
  - `withhold`
- Events are staged in local state and can be recovered if the session is interrupted.

### 4. Backend Ingestion

- The mobile client sends event batches to `POST /sessions/{id}/events`.
- Backend validation ensures:
  - the authenticated user owns the session
  - the session is still mutable
  - event timestamps are strictly increasing
  - duplicate or repeated trial outcomes are rejected

### 5. Feature Extraction

- The backend converts raw events into structured behavioral features.
- Examples:
  - reaction mean/median RT
  - reaction variability
  - lapse count
  - false starts
  - go/no-go hit rate and false alarm rate
  - sustained early vs late accuracy
  - slowing over time

### 6. Baseline Comparison

- The user’s current session is compared to a rolling baseline.
- Baseline deltas are computed feature-by-feature.
- After completion, the baseline is updated using the new structured feature vector.

### 7. Inference

- Structured inference produces:
  - readiness score
  - risk band
  - sub-scores
  - top contributors
- The prediction path is deterministic and does not rely on an LLM.

### 8. Explanation

- Only structured signals are passed to the explanation layer.
- The explanation layer never receives raw task video/audio or free-form behavior descriptions.
- The LLM is used only to summarize structured outputs in careful, non-diagnostic language.
- If no OpenAI key is configured, a safe template fallback explanation is used.

### 9. Results Rendering

- The mobile app fetches `GET /sessions/{id}/results`.
- Results screen renders:
  - animated readiness score
  - risk band
  - sub-scores
  - baseline trend
  - contributor breakdown
  - explanation text
- Insights screen renders:
  - session history
  - reaction profile
  - baseline comparison
  - factor breakdown

## Component Responsibility Map

### Frontend

- `apps/mobile/src/features/tasks/useTaskEngine.ts`
  - timing-sensitive task orchestration and event capture
- `apps/mobile/src/store/appStore.ts`
  - auth bootstrap, session orchestration, fallback flow, recovery
- `apps/mobile/src/screens/*.tsx`
  - product surfaces for onboarding, tasks, processing, results, insights
- `apps/mobile/src/lib/api.ts`
  - typed API access and auth header handling

### Backend API

- `apps/backend/app/api/routes/auth.py`
  - auth endpoints
- `apps/backend/app/api/routes/sessions.py`
  - session lifecycle, ingestion, completion, results, history
- `apps/backend/app/api/dependencies.py`
  - authenticated identity and session ownership checks
- `apps/backend/app/services/session_validation.py`
  - session integrity and lifecycle validation

### Model / Structured Scoring

- `apps/backend/app/ml/feature_extraction.py`
  - raw event -> feature vector
- `apps/backend/app/ml/baseline.py`
  - rolling baseline and delta calculation
- `apps/backend/app/ml/inference.py`
  - structured readiness scoring and contributors

### Explanation Layer

- `apps/backend/app/services/explanations.py`
  - explanation-only text generation from structured payloads
- `apps/backend/app/services/session_pipeline.py`
  - orchestration from events to prediction snapshot and explanation
