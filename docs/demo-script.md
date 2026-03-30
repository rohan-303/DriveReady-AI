# DriveReady AI Demo Support

## 3-Minute Demo Script

### 0:00 to 0:30

- Open Home.
- Explain that DriveReady AI offers a short pre-drive attention-readiness check.
- State the product boundary clearly:
  - it estimates attention-related readiness indicators
  - it does not determine legal driving fitness or diagnose medical conditions

### 0:30 to 1:15

- Start the readiness check.
- Briefly describe the three tasks:
  - reaction timing
  - go / no-go inhibitory control
  - sustained focus
- Emphasize that the tasks are short and designed for a low-friction pre-drive routine.

### 1:15 to 1:45

- Pause on the processing screen.
- Explain the pipeline simply:
  - raw events are captured on-device
  - backend extracts structured features
  - the session is compared to personal baseline
  - structured inference computes score and contributors
  - explanation text is generated only after scoring

### 1:45 to 2:30

- Show Results.
- Highlight:
  - animated readiness score
  - risk band
  - sub-scores
  - contributor bars
  - concise explanation

### 2:30 to 3:00

- Open Insights.
- Show history, reaction profile, and baseline comparison.
- Close by restating the positioning: interpretable, careful, baseline-aware, and non-diagnostic.

## 5-Minute Demo Script

### 0:00 to 0:45

- Start on Onboarding or Home.
- Explain what the app is for and what it is not for.
- Note that it is designed as a premium consumer/mobile MVP, not a medical device.

### 0:45 to 1:45

- Walk through the test flow.
- Describe each task’s purpose in one line:
  - reaction task for timing stability and lapses
  - go / no-go for response restraint
  - sustained attention for consistency over time

### 1:45 to 2:30

- Pause on Processing.
- Explain the architecture:
  - session start
  - event logging
  - backend ingestion
  - feature extraction
  - baseline comparison
  - structured inference
  - explanation generation

### 2:30 to 3:45

- Show Results in detail.
- Call out:
  - readiness score
  - band
  - explanation
  - baseline trend
  - top contributors

### 3:45 to 4:30

- Open Insights.
- Show session history and reaction profile.
- Explain how baseline comparison becomes more meaningful over repeated use.

### 4:30 to 5:00

- End with credibility framing:
  - structured ML for prediction
  - LLM only for explanation
  - explicit ethical boundaries

## Walkthrough Outline

### Onboarding

- explain boundaries and trust framing
- explain privacy and baseline concept

### Taking a Readiness Check

- begin session
- complete the three short tasks
- show the calm processing state

### Showing Results

- score and band
- explanation
- sub-scores
- contributor bars

### Showing Insights / History

- session trend
- reaction profile
- baseline comparison

### Explaining Baseline and Contributors

- baseline is personal, rolling, and session-based
- contributors explain what most influenced the result
- explanations are grounded in structured outputs

## Stakeholder Talking Points

### Technical Reviewers

- prediction path is structured and auditable
- task engine isolates timing-sensitive logic
- backend enforces authenticated session ownership and lifecycle validation
- explanation layer is downstream of prediction, not upstream

### Product Reviewers

- the flow is short enough for real use
- the UX is designed to feel calm, premium, and responsible
- baseline comparison improves repeat-value over time

### Non-Technical Stakeholders

- the app gives a quick attention-readiness check
- it explains results in plain language
- it avoids overclaiming and stays within careful boundaries
