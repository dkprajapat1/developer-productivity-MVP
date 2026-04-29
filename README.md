# Developer Productivity MVP (IC View)

This MVP converts raw engineering metrics into meaningful insight and actionable next steps for an individual developer.

Instead of only showing numbers, the app explains what the numbers imply and what to do next.

## Problem Overview

Raw metrics such as lead time, cycle time, and bug rate are useful but incomplete.  
A developer or manager still needs answers to:

- Why performance is good or bad
- Which behavior should change

This project addresses that by mapping:

`metrics -> insights -> suggestions`

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Data source: static JSON files in `data/`

## Project Structure

```text
Developer Productivity MVP/
  data/
  backend/
    server.js
    metrics.js
    insights.js
    package.json
  frontend/
    components/
      Dashboard.jsx
      DeveloperSelector.jsx
      MetricsCard.jsx
    src/
      main.jsx
      styles.css
    index.html
    vite.config.js
    package.json
  README.md
```

## How It Works

1. User selects `developer_id` and `month`
2. Backend filters all datasets for that selection
3. Metrics are calculated
4. Insight and suggestion layers are generated
5. Frontend renders a decision-support dashboard

## Data Inputs

The backend reads:

- `Fact_Pull_Requests.json`
- `Fact_Jira_Issues.json`
- `Fact_CI_Deployments.json`
- `Fact_Bug_Reports.json`
- `Dim_Developers.json`

Linking keys used:

- `developer_id`
- `issue_id`
- `pr_id`

## Metrics Definition (MVP)

- **Lead Time for Changes**: average `lead_time_days` from successful deployments for selected developer+month.  
  Fallback: PR `merge_time_hours / 24` if deployment lead time is unavailable.
- **Cycle Time**: average `cycle_time_days` from Jira issues.
- **Bug Rate**: `(bugs found in month / successful deployments in month) * 100`.
- **Deployment Frequency**: number of successful deployments in selected month.
- **PR Throughput**: number of merged PRs in selected month.

## Insight Layer

Metrics are interpreted with explainable thresholds, e.g.:

- High lead time => delivery flow is slower than expected
- High cycle time => work items may be too large
- High bug rate => quality risk is increasing
- Low deployment frequency => release cadence is slow

## Suggestion Layer

Each insight maps to practical actions, such as:

- Reduce PR size
- Improve code review turnaround
- Break issues into smaller tasks
- Strengthen pre-deployment testing

## API Endpoints

- `GET /api/developers` -> list developers
- `GET /api/months` -> list available months
- `GET /api/dashboard?developer_id=DEV-002&month=2026-04` -> metrics + insights + suggestions

## Run Instructions

### 1) Start backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.

### 2) Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on Vite default URL (typically `http://localhost:5173`).

## Assumptions

- MVP is IC-only (one developer at a time).
- Monthly analysis is based on month fields already present in source data.
- Bug rate is normalized by successful deployments, not by issue count.
- Thresholds are fixed and simple for explainability.

## Limitations

- Static JSON data; no persistent database.
- Rules are threshold-based, not ML-driven.
- No historical trend charting across many months.
- No team-level or manager-level view in this MVP.
