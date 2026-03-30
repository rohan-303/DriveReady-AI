# DriveReady AI Architecture

## 1. Final Architecture

DriveReady AI is organized as a monorepo with four primary layers:

1. Mobile client
   - Expo + React Native + TypeScript
   - Navigation, test engine, local persistence, premium visualization
   - Secure auth token storage via Expo SecureStore
2. Shared contracts
   - TypeScript types for API payloads, task events, session results, and design tokens
3. Backend application
   - FastAPI + Pydantic + SQLAlchemy
   - PostgreSQL persistence
   - Structured feature extraction, baseline engine, ML inference, contributor extraction
4. Explanation service
   - OpenAI API used only after structured scoring
   - Receives summarized features, baseline deltas, score, risk band, and top contributors

### Core Data Flow

1. User starts a session in mobile.
2. Mobile records precise task events and submits batched events to backend.
3. Backend extracts behavioral features from raw events.
4. Backend updates or references the rolling personal baseline.
5. Structured inference pipeline computes score, sub-scores, risk band, and factor contributions.
6. Explanation payload is derived from structured outputs only.
7. Optional explanation generation produces careful non-diagnostic language.
8. Mobile renders results, history, contributor breakdown, and baseline comparisons.

### Why this architecture

- Keeps timing-sensitive task execution local to the device.
- Prevents fake AI by separating feature engineering from explanation generation.
- Supports future regulated review by keeping raw trials, derived features, prediction snapshots, and explanation logs auditable.
- Makes demo mode easy without forking product logic.

## 2. Folder Structure

```text
DriveReady AI/
  apps/
    mobile/
      app.json
      package.json
      babel.config.js
      tsconfig.json
      src/
        app/
        components/
        features/
          onboarding/
          home/
          tasks/
          results/
          profile/
        hooks/
        lib/
        mocks/
        navigation/
        providers/
        screens/
        store/
        theme/
    backend/
      pyproject.toml
      Dockerfile
      docker-compose.yml
      alembic.ini
      alembic/
      app/
        api/
        core/
        db/
        ml/
        models/
        schemas/
        seed/
        services/
        tests/
  packages/
    contracts/
    ui/
  docs/
    architecture.md
```

## 3. Screen Map

### Onboarding Stack

- Welcome / value proposition
- Safety and boundaries
- Consent and privacy
- Baseline intro

### Main App Tabs

- Home
- Insights
- History
- Profile

### Session Flow Stack

- Pre-check intro
- Reaction Time Task
- Go / No-Go Task
- Sustained Attention Task
- Processing
- Results
- Detailed Insights

### Utility Screens

- Login / register
- Demo mode entry
- Notification preferences
- Data controls
- About and disclaimer

## 4. Reusable Components

- `ScreenShell`
- `GradientBackground`
- `Card`
- `MetricCard`
- `StatusPill`
- `PrimaryButton`
- `SecondaryButton`
- `TaskHeader`
- `ProgressStepper`
- `ChartCard`
- `InsightChip`
- `EmptyState`
- `ErrorState`
- `LoadingState`
- `SectionHeader`
- `ToggleRow`
- `FormField`
- `NumericScoreRing`
- `SubscoreBar`
- `TrendBadge`

## 5. Database Schema

### `users`

- `id` UUID PK
- `email` unique
- `password_hash`
- `display_name`
- `created_at`
- `updated_at`
- `last_active_at`
- `demo_account` boolean

### `settings`

- `id` UUID PK
- `user_id` FK unique
- `theme`
- `notifications_enabled`
- `reduced_motion`
- `consent_accepted_at`
- `privacy_version`
- `default_self_report_tag`

### `sessions`

- `id` UUID PK
- `user_id` FK
- `status`
- `started_at`
- `completed_at`
- `client_started_at`
- `timezone`
- `local_hour`
- `day_of_week`
- `session_number`
- `self_report_tag`
- `device_model`
- `app_version`
- `demo_mode`

### `trial_events`

- `id` UUID PK
- `session_id` FK
- `task_type`
- `trial_index`
- `event_type`
- `stimulus_type`
- `expected_response`
- `actual_response`
- `correct`
- `latency_ms`
- `event_ts_ms`
- `payload_json`

### `feature_vectors`

- `id` UUID PK
- `session_id` FK unique
- `features_json`
- `reaction_mean_rt`
- `reaction_median_rt`
- `reaction_sd_rt`
- `reaction_cv`
- `reaction_lapse_count`
- `reaction_false_start_count`
- `gng_hit_rate`
- `gng_miss_rate`
- `gng_false_alarm_rate`
- `gng_mean_correct_rt`
- `gng_response_consistency`
- `sustained_early_accuracy`
- `sustained_late_accuracy`
- `sustained_decline_pct`
- `sustained_target_misses`
- `sustained_response_slowing`
- `baseline_delta_json`
- `created_at`

### `predictions`

- `id` UUID PK
- `session_id` FK unique
- `model_version`
- `readiness_score`
- `risk_band`
- `reaction_stability_score`
- `attention_control_score`
- `sustained_focus_score`
- `contributors_json`
- `explanation_input_json`
- `created_at`

### `baselines`

- `id` UUID PK
- `user_id` FK unique
- `baseline_version`
- `sample_count`
- `rolling_window`
- `features_json`
- `updated_at`

### `explanation_logs`

- `id` UUID PK
- `session_id` FK
- `provider`
- `model`
- `input_json`
- `output_text`
- `safety_flags_json`
- `created_at`

## 6. API Contract

### Auth

#### `POST /auth/register`

Request:

```json
{
  "email": "demo@driveready.ai",
  "password": "Password123!",
  "display_name": "Demo Driver"
}
```

Response:

```json
{
  "access_token": "jwt",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "demo@driveready.ai",
    "display_name": "Demo Driver",
    "demo_account": false
  }
}
```

#### `POST /auth/login`

Request:

```json
{
  "email": "demo@driveready.ai",
  "password": "Password123!"
}
```

Response mirrors register.

### User

#### `GET /me`

Returns user profile and settings summary.

### Sessions

#### `POST /sessions/start`

Request:

```json
{
  "timezone": "America/New_York",
  "self_report_tag": "rested",
  "device_model": "iPhone15,2",
  "app_version": "1.0.0",
  "demo_mode": false
}
```

Response:

```json
{
  "session_id": "uuid",
  "session_number": 12,
  "started_at": "2026-03-23T11:00:00Z"
}
```

#### `POST /sessions/{id}/events`

Request:

```json
{
  "events": [
    {
      "task_type": "reaction",
      "trial_index": 1,
      "event_type": "response",
      "stimulus_type": "green_pulse",
      "expected_response": true,
      "actual_response": true,
      "correct": true,
      "latency_ms": 312,
      "event_ts_ms": 1711182000123,
      "payload": {
        "stimulus_delay_ms": 1420
      }
    }
  ]
}
```

Response:

```json
{
  "accepted": 24
}
```

#### `POST /sessions/{id}/complete`

Request:

```json
{
  "generate_explanation": true
}
```

Response:

```json
{
  "session_id": "uuid",
  "status": "completed",
  "prediction_ready": true,
  "result_id": "uuid"
}
```

#### `GET /sessions/{id}/results`

Response:

```json
{
  "session_id": "uuid",
  "readiness_score": 78,
  "risk_band": "moderate",
  "subscores": {
    "reaction_stability": 74,
    "attention_control": 81,
    "sustained_focus": 76
  },
  "top_contributors": [
    {
      "feature": "reaction_cv",
      "direction": "negative",
      "impact": 0.21,
      "label": "Response timing was less consistent than your baseline"
    }
  ],
  "baseline_delta_summary": {
    "overall_delta_pct": -8.4,
    "compared_to_sessions": 14
  },
  "explanation": "Your responses were generally accurate, though timing was less steady than usual. This suggests a moderate level of attention readiness today."
}
```

#### `GET /sessions/history`

Returns paginated history plus chart-friendly trend data.

### Baseline

#### `GET /baseline`

Returns rolling baseline metrics, sample count, last updated time, and calibration guidance.

### Settings

#### `PATCH /settings`

Updates theme, reduced motion, notifications, and default self-report tag.

### Explanations

#### `POST /explanations/generate`

Regenerates explanation text from existing structured prediction payload.

## 7. Design System Tokens

### Color Tokens

- `bg.canvas.light`: `#F4F7FB`
- `bg.canvas.dark`: `#07111F`
- `bg.surface.light`: `#FFFFFF`
- `bg.surface.dark`: `#0D1A2B`
- `bg.elevated.light`: `#EAF0F8`
- `bg.elevated.dark`: `#11233A`
- `brand.primary.500`: `#123B73`
- `brand.primary.600`: `#0D2E5C`
- `brand.accent.500`: `#18B7C9`
- `brand.accent.600`: `#0E93A2`
- `text.primary.light`: `#0E1726`
- `text.primary.dark`: `#F3F7FB`
- `text.secondary.light`: `#506176`
- `text.secondary.dark`: `#9CB0C7`
- `status.success`: `#1FA971`
- `status.warning`: `#E7A63B`
- `status.risk`: `#E55C67`
- `status.info`: `#5EA7FF`
- `border.subtle.light`: `rgba(18, 59, 115, 0.08)`
- `border.subtle.dark`: `rgba(255, 255, 255, 0.08)`

### Typography Tokens

- `display`: 36 / 42 / 700
- `h1`: 28 / 34 / 700
- `h2`: 22 / 28 / 600
- `h3`: 18 / 24 / 600
- `body`: 16 / 24 / 400
- `bodyStrong`: 16 / 24 / 600
- `caption`: 13 / 18 / 500
- `metricXL`: 48 / 52 / 700
- `metricLG`: 32 / 38 / 700

### Spacing Tokens

- `2`: 2
- `4`: 4
- `8`: 8
- `12`: 12
- `16`: 16
- `20`: 20
- `24`: 24
- `32`: 32
- `40`: 40
- `48`: 48

### Radius Tokens

- `sm`: 10
- `md`: 16
- `lg`: 24
- `xl`: 32
- `pill`: 999

### Shadow Tokens

- `soft`: low blur, low opacity
- `card`: medium blur, navy-tinted shadow
- `floating`: larger blur for score and modal surfaces

## 8. Key Implementation Decisions

- A deterministic baseline and structured model path always produce the score.
- Explanation generation is optional and retryable.
- Demo mode uses the same API contracts and rendering pipeline as live mode.
- Frontend task engine isolates trial scheduling and event capture from view rendering to reduce drift and improve testability.
