# DriveReady AI Case Study

## Problem

A lot of readiness-related consumer experiences either overclaim, feel gimmicky, or hide behind opaque “AI” language. I wanted to explore a more credible direction: a short, interpretable mobile experience that estimates attention-related readiness before driving without pretending to diagnose impairment or determine legal fitness.

## Why This Matters

Driving readiness is influenced by attention, consistency, and response control, but most people are not going to complete a long assessment before getting in a car. That creates an interesting product challenge: how do you make something brief, elegant, and useful while staying honest about what the app can and cannot say?

## Product Strategy

The core strategy was to build a calm, premium, one-minute flow around three short cognitive tasks:

- reaction time / vigilance
- inhibitory control
- sustained attention

The app is designed to feel lightweight enough for repeat use, while increasing value over time through personal baseline comparison instead of treating each session as an isolated score.

## Architecture

The system is split into four clear layers:

- Expo React Native mobile client
- shared TypeScript contracts and design tokens
- FastAPI backend with structured event ingestion and scoring
- explanation layer that only summarizes structured outputs

Raw task events are captured on-device, uploaded to the backend, converted into behavioral features, compared with a rolling baseline, scored through a structured inference path, and finally explained in plain language.

## Technical Decisions

### Structured ML over generative prediction

The most important architectural decision was to keep prediction structured and auditable. The backend computes real behavioral features and uses a deterministic scoring path, which makes the result easier to validate, test, and explain.

### LLM only for explanation

I kept the LLM downstream of prediction. It only receives structured summary signals and never decides the score itself. That separation makes the system safer and more credible.

### Timing-sensitive task logic on mobile

The task engine isolates trial scheduling and event capture from presentation logic so the behavioral signal path is less fragile and easier to reason about.

### Personal baseline as a first-class concept

Instead of only producing a global score, the system compares sessions to a rolling personal baseline. That makes repeat use more meaningful and aligns better with how short readiness checks are actually interpreted.

## Challenges Solved

### Making the AI claim honest

A major challenge was resisting the temptation to make the product sound more intelligent than the system really is. I explicitly separated structured prediction from language generation so the architecture supports the product claim rather than undermining it.

### Balancing speed with signal quality

The assessment needed to stay short enough for real use while still capturing multiple dimensions of performance. That shaped the choice of the three-task battery and the feature set.

### Session integrity and trustworthiness

I added authenticated session ownership, strict lifecycle validation, duplicate-completion protection, and duplicate/replayed event rejection so the backend behaves like a serious system rather than a demo-only API.

### Presentation quality without adding fluff

The UI needed to feel polished and premium, but not theatrical. I focused on hierarchy, spacing, contributor visibility, trend views, and subtle motion instead of gimmicky animation.

## What Makes This Different

- It does not use an LLM as the predictor.
- It makes careful product-boundary decisions instead of overclaiming.
- It treats baseline comparison and interpretability as core UX features.
- It combines mobile product design, backend systems thinking, and applied ML structure in one project.

## Current Limitations

- The current inference path is MVP-stage and still needs broader calibration/validation.
- The task battery is intentionally brief and narrow in scope.
- Branding assets are prepared conceptually but not finalized as export-ready visuals.
- Frontend testing currently focuses more on orchestration than full rendered UI behavior.

## Why This Is a Strong Product-Engineering Project

DriveReady AI is a good example of product engineering across layers: interaction design, mobile state orchestration, backend lifecycle integrity, structured inference design, and careful AI product framing. The project is strongest as a demonstration of sound system design and responsible product thinking, not as a claim of clinical or regulatory readiness.
