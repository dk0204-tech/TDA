# EnsembleLab

**Understanding intelligence through collective learning.**

EnsembleLab is a frontend for an academic machine learning research project. It teaches how decision trees, bagging and boosting work, prepares experiments for a FastAPI service, compares classifiers on the Breast Cancer Wisconsin Diagnostic dataset and accepts real predictions from trained models.

The interface is frontend-only. It does not fit models or invent results in the browser.

---

## Stack

- React 18 + TypeScript (strict)
- Vite 6
- Tailwind CSS 3
- React Router 6
- Framer Motion
- Recharts
- Lucide React
- Axios

The hero particle field is the React Bits **ParticleRays** component, adapted into `src/components/reactbits`.

---

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

Production checks:

```bash
npm run typecheck
npm run build
npm run preview
```

The built files are written to `dist/`.

---

## Pages

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Overview | Research dashboard, dataset identification, metrics, algorithm cards, learning progression and highlights |
| `/learn/algorithms` | Algorithms | Module index and family comparison |
| `/learn/decision-trees` | Decision Trees | Impurity formulas and an interactive CART tree on a teaching dataset |
| `/learn/bagging` | Bagging | Bootstrap resampling, three tree predictions, majority vote and Random Forest notes |
| `/learn/boosting` | Boosting | Five-round AdaBoost simulation, sample weights, Gradient Boosting notes and bagging comparison |
| `/laboratory` | Model Laboratory | Model selection, hyperparameter controls, training through the backend |
| `/comparison` | Model Comparison | Sortable table, charts, ROC curves, radar chart, confusion matrices, metric interpretation |
| `/prediction` | Prediction Studio | 30 validated inputs, example vector and backend prediction result |
| `/methodology` | Methodology | Dataset, preprocessing, experimental setup, evaluation and selection rationale |
| `/about` | About | Objective, technology, scope, limitations, editable author placeholders |

Unknown routes show an in-app not-found state.

---

## Environment variables

Copy `.env.example` to `.env` for local development:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI service. No trailing slash is required. |
| `VITE_GITHUB_URL` | `https://github.com/` | Repository link in the sidebar and About page. Set this to the real project repository. |
| `VITE_ALLOW_DEMO_DATA` | `true` | Set to `false` to remove the opt-in demo preview in Model Comparison. Demo data is never shown automatically. |

Only `VITE_` variables are exposed to the browser. Do not put secrets in them.

---

## Backend API contract

The frontend calls these endpoints. All responses are normalised in `src/services/api.ts`; both `snake_case` and `camelCase` field names are accepted where practical.

### `GET /health`

```json
{ "status": "ok", "service": "ensemblelab-api", "version": "1.0.0" }
```

Any `2xx` response with a status other than `error`, `down`, `unhealthy` or `offline` marks the backend online. A `4 s` timeout defines a connection failure.

### `GET /models`

Returns trained models. Either an array or `{ "models": [...] }`:

```json
{
  "models": [
    {
      "model_id": "random_forest",
      "trained": true,
      "version": "1.0.0",
      "trained_at": "2026-01-01T10:00:00Z",
      "hyperparameters": { "n_estimators": 200, "max_depth": null, "max_features": "sqrt", "min_samples_split": 2 }
    }
  ]
}
```

Model identifiers: `decision_tree`, `random_forest`, `extra_trees`, `adaboost`, `gradient_boosting`.

### `GET /models/metrics`

Returns the evaluation results. Either an array or an object:

```json
{
  "selected_model": "random_forest",
  "selection_justification": "Written, experimentally verified reasoning supplied by the backend.",
  "models": [
    {
      "model_id": "random_forest",
      "accuracy": 0.9649,
      "precision": 0.9524,
      "recall": 0.9524,
      "f1": 0.9524,
      "roc_auc": 0.993,
      "training_time": 0.386,
      "version": "1.0.0",
      "trained_at": "2026-01-01T10:00:00Z",
      "confusion_matrix": { "tn": 70, "fp": 2, "fn": 2, "tp": 40 },
      "roc_curve": [
        { "fpr": 0, "tpr": 0 },
        { "fpr": 0.014, "tpr": 0.81 },
        { "fpr": 1, "tpr": 1 }
      ]
    }
  ]
}
```

Important details:

- Positive class is **malignant**.
- `confusion_matrix` may be an object (`tn`, `fp`, `fn`, `tp` or `true_negative`, ...) or the Scikit-learn nested array `[[tn, fp], [fn, tp]]`.
- If precision, recall, F1 or accuracy are absent but a confusion matrix is present, the frontend derives them with the standard formulas. ROC-AUC and training time must be supplied by the backend.
- If `roc_curve` is absent, the ROC panel says so. Curves are not synthesised.
- If `selected_model` is present, Methodology displays it with `selection_justification`. The frontend does not pick a winner.

### `POST /models/train`

Request:

```json
{
  "model_id": "random_forest",
  "hyperparameters": {
    "n_estimators": 200,
    "max_depth": null,
    "max_features": "sqrt",
    "min_samples_split": 2
  }
}
```

Response (all fields except confirmation are optional):

```json
{
  "status": "trained",
  "message": "Random Forest trained successfully.",
  "version": "1.0.0",
  "trained_at": "2026-01-01T10:00:00Z",
  "metrics": { "...": "same shape as one entry from /models/metrics" }
}
```

A status of `queued`, `accepted` or `pending` is shown as “Training accepted”; the UI then waits for metrics to appear in Model Comparison.

### `POST /predict`

Request:

```json
{
  "model_id": "random_forest",
  "features": {
    "mean radius": 17.99,
    "mean texture": 10.38,
    "mean perimeter": 122.8,
    "...": "all 30 sklearn feature names, including spaces"
  }
}
```

The 30 keys are the exact Scikit-learn Breast Cancer Wisconsin feature names: `mean radius`, `mean texture`, ..., `mean fractal dimension`, `radius error`, ..., `fractal dimension error`, `worst radius`, ..., `worst fractal dimension`.

Response:

```json
{
  "predicted_class": "malignant",
  "probability": 0.97,
  "timestamp": "2026-01-01T10:05:00Z",
  "model_version": "1.0.0"
}
```

Normalisation rules:

- `predicted_class` accepts `malignant` / `benign`, `M` / `B`, or numeric `0` / `1` (Scikit-learn: `0 = malignant`, `1 = benign`).
- `probability` is the confidence for the predicted class and must be in `0..1` (or `0..100`, which is divided by 100). `probabilities` arrays or objects are also accepted.
- If `timestamp` is absent, the client receipt time is shown.
- If `model_version` is absent, the UI shows `not reported`.

FastAPI examples for error payloads: `{ "detail": "message" }`. The UI shows the detail when available.

---

## Demo data policy

- The frontend never shows model results without a live response unless the visitor explicitly presses **Preview with DEMO DATA** in Model Comparison.
- Demo mode shows a large amber banner and `DEMO` chart badges. Demo metrics are generated in `src/lib/metrics.ts` and are not experimental findings.
- Demo mode can be disabled at build time with `VITE_ALLOW_DEMO_DATA=false`.
- Model Laboratory and Prediction Studio have no demo mode. Training and predictions require the backend.
- Interactive learning simulations use small, clearly labelled synthetic teaching datasets. They are separate from WDBC.

---

## Behaviour when the backend is offline

| Page | Behaviour |
| --- | --- |
| Overview, Learn, About | Fully usable |
| Model Laboratory | Models and hyperparameters can be inspected; Train Model is disabled and the run panel explains why |
| Model Comparison | Clear disconnected empty state; optional labelled demo preview |
| Prediction Studio | Form, validation, example and reset work; Run Prediction is disabled; no local predictions |
| Methodology | Protocol is readable; selected-model area shows “No verified selection available” |

The health check runs at startup, every 20 seconds while the tab is visible, when the tab becomes visible, and on manual refresh.

---

## Project structure

```text
src/
  components/
    layout/       Sidebar, Topbar, MobileNavigation, PageContainer, AppShell, PageFooter
    dashboard/    HeroSection, DatasetOverview, AlgorithmCards, LearningProgression, ResearchHighlights
    learning/     DecisionTreeVisualizer, BaggingVisualizer, BoostingVisualizer
    comparison/   ComparisonTable, MetricCharts, ROCChart, RadarComparisonChart, ConfusionMatrix, chartTheme
    prediction/   PredictionForm, FeatureInputGroup, PredictionResult
    common/       MetricCard, SectionHeader, LoadingState, EmptyState, StatusIndicator, ErrorBoundary, ...
    reactbits/    ParticleRays (React Bits, JavaScript + CSS variant)
  context/        HealthContext, ToastContext
  data/           models, features, learning datasets, model links
  hooks/          useBackendHealth
  lib/            tree algorithm, boosting algorithm, metrics helpers, navigation, utils
  pages/          Overview, Learn, ModelLaboratory, ModelComparison, PredictionStudio, Methodology, About
  services/       api.ts
  types/          model.ts, metrics.ts, prediction.ts
  App.tsx
  main.tsx
  index.css
```

The tree visualizer runs a real CART classifier (Gini) on a synthetic two-feature set. The bagging visualizer fits three trees on seeded bootstrap samples and aggregates their votes. The boosting visualizer runs weighted AdaBoost with depth-1 stumps. All three algorithms are implemented in `src/lib` and run only in the browser for teaching.

---

## Deploying to Vercel

### Option A — Git integration

1. Push the repository to GitHub or GitLab.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel reads `vercel.json`. Confirm:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_API_BASE_URL` = public HTTPS URL of the deployed FastAPI service (for example `https://ensemblelab-api.onrender.com`)
   - `VITE_GITHUB_URL` = project repository URL
   - `VITE_ALLOW_DEMO_DATA` = `true` or `false`
5. Deploy. The rewrite in `vercel.json` sends nested routes such as `/comparison` and `/learn/boosting` to `/index.html`, so a refresh works.
6. Add the Vercel domain to the FastAPI CORS allow-list.

`vercel.json`:

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/((?!assets/|favicon\\.svg).*)", "destination": "/index.html" }]
}
```

### Option B — Vercel CLI

```bash
npm install -g vercel
vercel
vercel env add VITE_API_BASE_URL production
vercel env add VITE_GITHUB_URL production
vercel --prod
```

Set environment variables for the Preview and Development environments too if needed. Vite reads `VITE_*` values at build time, so redeploy after changing them.

### Checklist

- [ ] `npm run build` passes locally.
- [ ] `VITE_API_BASE_URL` points to a public HTTPS backend with CORS enabled for the Vercel domain.
- [ ] Deep links refresh correctly, e.g. `/learn/boosting`, `/comparison`.
- [ ] Backend-offline states show correctly when the API URL is unreachable.
- [ ] No secrets are placed in `VITE_*` variables.
- [ ] `VITE_GITHUB_URL` is replaced with the real repository.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check with `tsc -b` and build to `dist/` |
| `npm run typecheck` | Type-check only |
| `npm run preview` | Serve the production build locally |

---

## License and use

Academic coursework project. The application is an educational machine learning demonstration and is **not** intended for clinical diagnosis or medical decision-making.
