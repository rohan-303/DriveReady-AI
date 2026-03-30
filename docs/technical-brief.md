# DriveReady AI Technical Brief

## What the App Measures

DriveReady AI measures short-task behavioral performance related to attention readiness before driving. In the current MVP, it focuses on three classes of signals:

- reaction time stability
- inhibitory control
- sustained attention over a short interval

These are measured through simple task interactions rather than passive sensing.

## What the App Does Not Measure

DriveReady AI does not directly measure:

- legal fitness to drive
- medical impairment
- intoxication
- neurological diagnosis
- real-world driving skill
- full cognitive capacity across all domains

It is intentionally framed as an attention-readiness indicator, not a diagnostic or regulatory tool.

## Why These Three Task Types Were Chosen

### Reaction Time / Vigilance

Reaction timing is a simple and interpretable way to observe alertness-related variability, slowed responses, lapses, and premature responses.

### Go / No-Go Inhibitory Control

Go / no-go performance adds a brief signal about response restraint and impulsive responding, which complements raw speed.

### Sustained Attention

Short vigilance-style performance across early and late segments provides a compact indicator of whether attention remains steady over time rather than only at the start of a task.

Taken together, these tasks offer broader coverage than reaction time alone while remaining feasible in a 45 to 75 second pre-drive flow.

## Why Structured ML Is Used for Prediction

The prediction path is intentionally structured:

1. collect raw task events
2. derive behavioral features
3. compare to baseline
4. compute score and contributors

This approach was chosen because it is:

- more auditable than a free-form generative system
- easier to validate and test
- easier to explain to reviewers and stakeholders
- better aligned with the product’s non-diagnostic positioning

The current MVP uses a deterministic structured scoring path that can later be replaced or calibrated by a stronger supervised model without changing the surrounding system design.

## Why the LLM Is Only Used for Explanation

The LLM is deliberately separated from prediction.

It is used only after structured scoring to turn a bounded payload into concise user-facing language. This keeps the system safer and more interpretable because:

- the score does not depend on generative variability
- the explanation can be constrained to non-diagnostic language
- the backend retains structured contributors and prediction snapshots for review

## Limitations

- The task battery is brief and intentionally narrow.
- The current MVP does not claim clinical or legal validity.
- Behavioral performance can be influenced by many factors outside the app’s scope.
- Short tasks are useful for lightweight indicators, not comprehensive assessment.
- The current inference path is production-like in structure but still MVP-stage in calibration.

## Future Work

- calibrate and validate the structured model on larger real-world datasets
- strengthen baseline confidence logic and recalibration guidance
- add richer charting based on real session volume
- formalize model versioning and offline evaluation reporting
- improve final brand assets and app-store packaging
- extend test coverage to broader UI surfaces and API integration cases
