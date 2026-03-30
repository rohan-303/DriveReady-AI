# DriveReady AI: Limitations, Future Work, And 60-Second Version

## Limitations
This system has important boundaries.

### What it does not do
- It does not use real driving telemetry.
- It does not predict crashes.
- It does not determine legal fitness to drive.
- It does not diagnose medical or cognitive conditions.
- It does not replace professional assessment.

### Current technical limitations
- The readiness model is structured and explainable, but not yet validated against real-world driving outcomes.
- The baseline is personal and useful for longitudinal comparison, but still depends on repeated user engagement.
- Task performance can be affected by context the app does not directly observe.
- The current system measures short-session task behavior, not the full complexity of driving performance.

## Future Work

### Data and validation
- collect a larger labeled dataset
- run a formal validation study
- evaluate correlation with external readiness or performance measures

### Product and sensing expansion
- integrate telematics or vehicle data
- compare pre-drive cognitive signal with later driving behavior
- support richer longitudinal analytics for repeated users

### Modeling improvements
- replace heuristic structured scoring with a trained supervised model once enough data exists
- calibrate contributor extraction against stronger empirical validation
- tune baseline rules with real user longitudinal data

### Research direction
- assess whether signal stability predicts session reliability
- test whether baseline-aware interpretation outperforms absolute-score interpretation
- study how users respond to careful, non-diagnostic readiness communication

## 60-Second Explanation
DriveReady AI is a mobile app that estimates attention-related driving readiness from a short pre-drive cognitive check. The user completes three tasks covering reaction timing, inhibitory control, and sustained attention. The backend turns the raw taps and timing into structured behavioral features, compares those features with the user's rolling personal baseline, and computes a readiness score plus interpretable subscores.

What makes it credible is that prediction is not done by an LLM. The scoring path is fully structured and auditable. The LLM, when used, only turns stored structured outputs into careful explanation text. I also added a signal-stability layer so the app can express how complete and internally consistent a session was, instead of presenting every score as equally strong evidence. It is intentionally not a medical, legal, or crash-prediction tool. It is an interpretable attention-readiness indicator with a strong mobile, backend, and applied-ML architecture.
