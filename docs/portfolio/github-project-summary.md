# DriveReady AI GitHub Project Summary

## Repo Description

DriveReady AI is a mobile-first MVP that estimates attention-related driving readiness from a short cognitive check. It combines an Expo React Native client, a FastAPI backend, structured behavioral feature extraction, rolling personal baseline comparison, and an explanation-only LLM layer.

## Project Overview

The app gives users a 45 to 75 second pre-drive check built around three task types:

- reaction time / vigilance
- go / no-go inhibitory control
- sustained attention

The system records trial-level events, derives structured behavioral features, compares them to a personal baseline, computes a readiness score and contributors, and then presents the result with careful, non-diagnostic language.

## Key Features

- Premium mobile flow from onboarding through results and insights
- Timing-sensitive task engine with trial-level event logging
- Authenticated session lifecycle with backend validation and duplicate-protection
- Structured feature extraction and baseline-aware scoring
- Explanation-only LLM integration after prediction
- Demo-safe seeded mode and fallback path for presentation/development

## Architecture Highlights

- Frontend: Expo + React Native + TypeScript + Zustand
- Backend: FastAPI + SQLModel + structured session pipeline
- Scoring: deterministic structured inference path, not an LLM predictor
- Explanation: generated only from structured score/baseline/contributor payloads

## Current Status

This is a production-oriented MVP rather than a fully validated production deployment. The architecture, session integrity, scoring flow, and presentation surfaces are implemented. The project is strong as a product-engineering and applied AI systems portfolio piece, while still leaving room for future calibration, validation, and final packaging polish.
