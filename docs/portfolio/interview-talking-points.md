# DriveReady AI Interview Talking Points

## Tell Me About This Project

DriveReady AI is a mobile MVP I built to explore a more credible approach to AI-assisted readiness assessment. The app gives users a short pre-drive cognitive check using reaction time, inhibitory control, and sustained attention tasks. On the backend, raw task events are turned into structured behavioral features, compared against a rolling personal baseline, and scored through a deterministic inference pipeline. The result is then presented with contributors, trend context, and a careful explanation. What I like about the project is that it combines product UX, mobile timing logic, backend systems design, and applied ML architecture in one cohesive system.

## Why Did You Use Structured ML Instead of an LLM as the Predictor?

Because I wanted the score to be auditable, stable, and defensible. A structured prediction path makes it easier to test, validate, and explain what drove the output. It also fits the product boundary better, since this app is explicitly not a diagnostic tool. I used the LLM only for explanation because language generation is useful for summarizing structured outputs, but I did not want generative variability deciding the readiness score itself.

## What Was the Hardest Engineering Challenge?

One of the hardest parts was keeping the system honest across layers. It’s easy to build something that looks like an AI product, but it’s harder to make the architecture actually support the claims in the UX. That meant separating prediction from explanation, handling timing-sensitive mobile task logic carefully, and adding backend lifecycle validation so session data could not be mutated or replayed in unsafe ways.

## How Did You Ensure Credibility and Safety?

I approached credibility in three ways. First, the product language explicitly says the app estimates attention-related readiness indicators only. Second, the prediction path is structured and interpretable, with contributors and baseline comparison rather than an opaque generative output. Third, the explanation layer is constrained to structured signals and never claims diagnosis or legal fitness. On the backend, I also added authenticated session ownership, duplicate-completion protection, and event validation so the data path itself is trustworthy.

## What Would You Improve Next?

The biggest next step would be calibration and validation with stronger real-world data. Architecturally, the app is set up for that already. Beyond that, I’d expand UI-level test coverage, improve the final brand asset package, and make the baseline guidance more sophisticated so the app can communicate confidence and recalibration more clearly over time.
