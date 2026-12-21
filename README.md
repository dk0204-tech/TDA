# EnsembleLab | TDA

**An interactive educational platform exploring machine learning algorithms and ensemble learning.**

Developed by **Puneeth Ram** under **TDA**.

- **Repository:** [github.com/dk0204-tech/TDA](https://github.com/dk0204-tech/TDA)
- **Developer profile:** [github.com/dk0204-tech](https://github.com/dk0204-tech)
- **Deployment platform:** Vercel

> This repository is **frontend-only**. It includes no backend and does not train models, compute experimental metrics or generate predictions in the browser. Evaluation charts are available only as an explicitly labelled **DEMO DATA** preview.

---

## Overview

EnsembleLab explains how decision trees grow into bagging and boosting ensembles, and how classifiers should be compared with more than a single accuracy score. The interface combines interactive teaching visualizers with a reference workspace for the Breast Cancer Wisconsin Diagnostic (WDBC) dataset.

The public build focuses on education and interface exploration:

- Learning modules include real, browser-side CART, bagging and AdaBoost teaching simulations on small synthetic datasets.
- Model Comparison shows charts and tables only after the visitor explicitly enables **DEMO DATA**. Demo values are illustrative and are not experimental findings.
- Model Laboratory lets visitors explore hyperparameter configurations. Training stays disabled in this build.
- Prediction Studio validates all 30 WDBC feature inputs, but predictions stay disabled in this build.
- An optional, externally hosted API can be attached at build time through `VITE_API_BASE_URL`. It is off by default.

| Item | Detail |
| --- | --- |
| Project name | EnsembleLab |
| Organization / Team | TDA |
| Developer | Puneeth Ram |
| GitHub username | dk0204-tech |
| Project type | Educational Machine Learning Platform |
| Stack | React, TypeScript, Vite, Tailwind CSS |
| Deployment platform | Vercel |
| Repository visibility | Public |

---

## Features

- **Seven routes** with client-side routing and Vercel SPA fallback.
- **Interactive learning modules:** CART decision tree with impurity calculations, bootstrap bagging with three trees and a weighted AdaBoost simulation.
- **Dashboard:** dataset overview, algorithm atlas, learning progression and research highlights.
- **Model Comparison workspace:** sortable metric table, custom model selection, accuracy, precision–recall, F1, training-time, ROC and radar charts, plus confusion matrices.
- **DEMO DATA preview:** opt-in only, marked with an amber banner and `DEMO` chart badges. Never loaded automatically.
- **Model Laboratory:** five classifier configurations with hyperparameter controls and a JSON request preview.
- **Prediction Studio:** all 30 input fields with range validation, an example vector, reset and accessible error states.
- **Methodology:** documented evaluation protocol, preprocessing rules, metric definitions and model-selection criteria.
- **About page:** project scope, technology stack, limitations and editable local author details.
- **Responsive and accessible layout** with mobile navigation, reduced-motion support and keyboard-friendly controls.
- **Production metadata:** page titles, meta description, favicon, Open Graph and social preview tags (site URL tags are generated from `VITE_SITE_URL`).

---

## Technologies

- **React 18** with **TypeScript** (strict)
- **Vite 6**
- **Tailwind CSS 3**
- **React Router 6**
- **Framer Motion**
- **Recharts**
- **Lucide React**
- **Native Fetch API** (optional external API adapter only)

There is no Python, FastAPI, Axios, database or server runtime in this repository. The hero particle field is the React Bits **ParticleRays** component, adapted into `src/components/reactbits`.

---

## Getting started

**Requirements:** Node.js 20 or newer and npm.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

To use `npm ci`, keep `package-lock.json` in the repository. Plain `npm install` also works.

### Environment variables

All variables are optional. Copy the example file if you want to customise local development:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_SITE_URL` | empty | Production site URL, without a trailing slash. When set, the build adds canonical, `og:url`, `og:image` and `twitter:image` tags pointing to `/og-image.png`. Leave empty until the real Vercel or custom domain is known. |
| `VITE_GITHUB_URL` | `https://github.com/dk0204-tech/TDA` | Repository link used in the sidebar, footer and About page. |
| `VITE_ALLOW_DEMO_DATA` | `true` | Set to `false` to hide the opt-in DEMO DATA preview in Model Comparison. |
| `VITE_API_BASE_URL` | empty | Optional base URL of an externally hosted API. Leave empty for the default frontend-only build. No localhost fallback exists, and no network request is made unless this is a valid `http(s)` URL. |

Vite exposes only variables prefixed with `VITE_` to the browser. Do not put secrets in them. Values are embedded at build time, so redeploy after changing them.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript checks with `tsc -b --pretty false` |
| `npm run build` | Type-check and build the production site to `dist/` |
| `npm run preview` | Serve the production build locally |

---

## Routes

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Overview | Dashboard, dataset overview, algorithm cards, learning progression and highlights |
| `/learn/algorithms` | Algorithms | Module index and family comparison |
| `/learn/decision-trees` | Decision Trees | Impurity formulas and an interactive CART tree |
| `/learn/bagging` | Bagging | Bootstrap resampling, tree votes and Random Forest notes |
| `/learn/boosting` | Boosting | AdaBoost rounds, sample weights and Gradient Boosting notes |
| `/laboratory` | Model Laboratory | Model selection, hyperparameter controls and configuration preview |
| `/comparison` | Model Comparison | Sortable table, charts, ROC curves, radar chart and confusion matrices |
| `/prediction` | Prediction Studio | 30 validated inputs, example vector and prediction output panel |
| `/methodology` | Methodology | Dataset, preprocessing, experimental setup, evaluation and selection criteria |
| `/about` | About | Objective, technology, scope, limitations and author information |

Unknown routes show an in-app not-found state. Nested routes such as `/comparison` and `/learn/boosting` work on refresh through the rewrite in `vercel.json`.

---

## ML functionality and data policy

### What runs in the browser

- The **Decision Trees**, **Bagging** and **Boosting** learning visualizers run real teaching algorithms on small synthetic datasets. They are clearly labelled as teaching examples and are separate from WDBC.
- **Model Comparison** shows DEMO DATA only when the visitor presses **Preview with DEMO DATA**. Demo values are generated in `src/lib/metrics.ts` for interface preview. They are not research results and must not be cited as such.
- **Model Laboratory** and **Prediction Studio** do not simulate training or predictions. Their action buttons stay disabled in the default build, with an explanation on screen.

### Optional external API adapter

The default build makes no network requests. If `VITE_API_BASE_URL` is explicitly set to an `http(s)` URL, the frontend can call an externally hosted service at `/health`, `/models`, `/models/metrics`, `/models/train` and `/predict`. That adapter is not required, and no backend is included or hosted by this repository. Model training, evaluation and predictions never run inside the browser.

### Health status labels

- `Demo mode` — default frontend-only build; no API configured and no network calls.
- `Checking` / `Online` / `Offline` — shown only when `VITE_API_BASE_URL` is configured.

---

## Production build

```bash
npm ci
npm run typecheck
npm run build
npm run preview
```

The production output is written to `dist/`. `vercel.json` sets the framework, install command, build command, output directory and SPA rewrite for Vercel.

---

## Deploy to Vercel from GitHub

The repository is prepared for direct deployment from `dk0204-tech/TDA`. Vercel configuration is checked into `vercel.json`:

- **Framework:** Vite
- **Root directory:** `./`
- **Install command:** `npm install`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA rewrite:** all non-asset paths serve `/index.html`, so nested routes work on refresh.

### 1. Log in to Vercel

Go to [vercel.com/login](https://vercel.com/login) and sign in with the GitHub account that can access `dk0204-tech/TDA`.

### 2. Import the repository

1. Open the Vercel dashboard and select **Add New → Project**.
2. Under **Import Git Repository**, find `dk0204-tech/TDA`.
3. If the repository is not listed, select **Adjust GitHub App Permissions** (or **Configure GitHub App**) and grant Vercel access to `TDA`.
4. Select **Import**.

### 3. Configure the project

Confirm these settings on the import screen:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `./` |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

`vercel.json` already provides these values. Do not add a backend, server runtime or external hosting service.

Environment variables are optional for the first deploy. Leave `VITE_API_BASE_URL` empty to keep the site frontend-only. You can add these later under **Project Settings → Environment Variables** (Production):

- `VITE_SITE_URL` — set to the actual production URL after the first deploy.
- `VITE_GITHUB_URL` — `https://github.com/dk0204-tech/TDA` (already the code default).
- `VITE_ALLOW_DEMO_DATA` — `true` (default), or `false` to hide the DEMO DATA preview.

### 4. Deploy

Select **Deploy**. Vercel installs dependencies from `package-lock.json`, runs `npm run build`, publishes `dist/` and applies the rewrite in `vercel.json`.

### 5. Get the public URL

When the build finishes, Vercel shows the production URL in the deployment confirmation and on the project **Overview** page. The same URL is listed under **Project Settings → Domains**. This repository does not hard-code or guess that URL.

After you know the URL:

1. Open **Project Settings → Environment Variables**.
2. Add `VITE_SITE_URL` for the **Production** environment, using the exact `https://…` domain without a trailing slash.
3. Go to **Deployments**, open the latest production deployment and select **Redeploy**.

This adds the correct canonical link, `og:url` and absolute social-preview image URL for `https://<your-domain>/og-image.png`.

### 6. Connect a custom domain later

1. Open the project in Vercel and go to **Project Settings → Domains**.
2. Select **Add Domain** and enter your domain.
3. Follow the DNS instructions Vercel shows (for an apex domain, the `A` record Vercel provides; for `www`, a `CNAME` to Vercel). Remove conflicting records if Vercel asks you to.
4. Wait for verification and the SSL certificate to become active.
5. Update `VITE_SITE_URL` in the Production environment to the custom domain (for example `https://your-domain.com`), then redeploy so canonical and social-preview metadata use the new address.

### Vercel CLI (alternative)

```bash
npm install -g vercel
vercel
vercel env add VITE_SITE_URL production
vercel --prod
```

Set any other optional variables the same way. Vite reads `VITE_*` values at build time, so redeploy after changing them.

---

## Project structure

```text
public/
  favicon.svg          Branded favicon
  og-image.png         1200 × 630 social preview image
src/
  components/
    layout/            Sidebar, Topbar, MobileNavigation, PageContainer, AppShell, PageFooter
    dashboard/         HeroSection, DatasetOverview, AlgorithmCards, LearningProgression, ResearchHighlights
    learning/          DecisionTreeVisualizer, BaggingVisualizer, BoostingVisualizer
    comparison/        ComparisonTable, MetricCharts, ROCChart, RadarComparisonChart, ConfusionMatrix, chartTheme
    prediction/        PredictionForm, FeatureInputGroup, PredictionResult
    common/            MetricCard, SectionHeader, LoadingState, EmptyState, StatusIndicator, ErrorBoundary, ...
    reactbits/         ParticleRays (React Bits, JavaScript + CSS variant)
  context/             HealthContext, ToastContext
  data/                models, features, learning datasets, project identity
  hooks/               useBackendHealth (guarded; no polling without an API URL)
  lib/                 tree algorithm, boosting algorithm, metrics helpers, navigation, utils
  pages/               Overview, Learn, ModelLaboratory, ModelComparison, PredictionStudio, Methodology, About
  services/            api.ts (native fetch adapter, demo payload)
  types/               model.ts, metrics.ts, prediction.ts
  App.tsx
  main.tsx
  index.css
index.html             Base metadata; URL-dependent tags injected at build time
vite.config.ts         Vite config, vendor chunks and site-meta plugin
vercel.json            Vercel build settings and SPA rewrite
.env.example           Optional environment variable template
```

---

## Developer attribution

- **Developer:** Puneeth Ram
- **Organization / Team:** TDA
- **GitHub:** [dk0204-tech](https://github.com/dk0204-tech)
- **Repository:** [github.com/dk0204-tech/TDA](https://github.com/dk0204-tech/TDA)

---

## Educational use

EnsembleLab is an educational machine learning demonstration. It is **not** a medical device and must not be used for clinical diagnosis or medical decision-making. DEMO DATA values are illustrative interface samples, not experimental findings.
