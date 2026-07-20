# priorauth-web

Prior Authorization Portal — the provider-facing UI. Dashboard over the request
pipeline, a submission form, per-request detail with a live-polling status and
confidence gauge, and the manual review queue with claim-history context.

Teaching repo for [The 10x Toolkit](https://learnings.varasrinivas.com/the-full-ai-course/).
Talks to [priorauth-api](https://github.com/varasrinivas/priorauth-api) (proxied under `/api`).

## Stack

React 19 · Vite 8 · TypeScript 6 · React Router 7 · Vitest + React Testing Library

## Quickstart

```bash
# in ../priorauth-api: docker compose up -d && ./mvnw spring-boot:run   (API on :8080)
npm install
npm run dev        # UI on :5173, /api proxied to :8080
npm test           # vitest run
```

## Layout

```
src/
  pages/       Dashboard, RequestDetail, SubmitRequest, ReviewQueue
  components/  RequestTable, StatusBadge, DenialReasonsChart, ConfidenceGauge
  hooks/       usePriorAuthStatus, usePriorAuthForm, useReviewQueue
  api/         client.ts (typed fetch wrapper)
  test/        Vitest + React Testing Library
```

## Domain

A confidence score of **0.85 or higher auto-approves — the threshold is inclusive.**
Statuses: `SUBMITTED → ELIGIBLE → AUTO_APPROVED | DENIED | MANUAL_REVIEW → APPROVED | DENIED`.

## Labs

Course labs branch from `lab/start`. `main` is frozen at the same commit.
