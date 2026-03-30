# DriveReady AI: How It Works

## Simple Explanation
The app gives the user a short pre-drive cognitive check, turns the raw taps and timing into structured behavioral features, compares those features with the user's recent baseline, computes a readiness score with a structured model, and then generates a careful explanation from the stored result.

## Step-By-Step Flow

### 1. The user completes three short cognitive tasks
The session includes:

- a reaction-time / vigilance task
- a go / no-go inhibitory-control task
- a sustained-attention task

Each task is designed to capture a different part of attention-related readiness.

### 2. The app logs raw behavioral events
For each trial, the system records structured events such as:

- task type
- trial index
- expected response
- actual response
- correctness
- latency
- event timestamp

This keeps the scoring pipeline auditable. The backend does not receive a pre-baked score from the app. It receives the underlying task behavior.

### 3. The backend extracts behavioral features
The backend converts raw events into structured features such as:

- mean and variability of reaction time
- lapse count and false starts
- hit rate, miss rate, and false-alarm rate
- early versus late sustained-attention accuracy
- decline across task duration
- late-phase slowing and late-phase consistency

These features are the model inputs.

### 4. The session is compared with the user's baseline
The system keeps a rolling personal baseline built from prior sessions.

That baseline is used to answer questions like:

- was reaction timing more variable than usual?
- was inhibition accuracy close to the user's normal pattern?
- did sustained focus decline more than the user's typical within-task drop?

Baseline comparisons stay muted until enough sessions exist, so the app does not overstate the meaning of very early sessions.

### 5. A structured inference layer computes the result
The readiness score is produced by a structured scoring pipeline, not by a language model.

The pipeline computes:

- overall readiness score
- readiness band
- three interpretable subscores
- ranked contributors
- signal-stability indicator

This keeps the output explainable and consistent.

### 6. Signal stability is assessed
The app also calculates how stable and trustworthy the current session signals are.

This uses:

- trial coverage
- within-session consistency
- late-phase signal quality
- baseline maturity

Signal stability does not mean "likelihood of safe driving." It means how complete and internally consistent the measured session was, and how mature the user's baseline context is.

### 7. An explanation is generated from structured outputs only
After the structured scoring is complete, the system generates user-facing explanation text.

Important boundary:

- the model does not use the LLM to predict readiness
- the LLM only receives structured summarized outputs
- if the LLM is unavailable, a deterministic fallback explanation is generated from the same stored structured payload

### 8. Results and history are rendered
The mobile app shows:

- readiness score
- risk band
- subscore breakdown
- contributor evidence
- baseline comparison
- signal stability
- longitudinal history and trend summaries

Because these views are driven from stored session results, historical interpretation stays coherent over time.

## Technical Summary
In short:

raw task events -> feature extraction -> baseline comparison -> structured inference -> signal stability -> explanation generation -> results/history rendering

That separation is what makes the system easier to audit, explain, and extend.
