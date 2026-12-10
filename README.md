# Student Performance Analysis & Class Monitoring System

Web frontend and FastAPI backend for the **MATLAB Fundamentals Mini Project (Version 2.0)**, powered by **GNU Octave** and containerized with Docker Compose.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Computation Engine** | GNU Octave (`octave-cli`), MATLAB `.m` scripts |
| **Backend API** | Python 3.12 (`python:3.12-slim`), FastAPI `0.115.6`, Uvicorn `0.34.0`, Pydantic `2.10.4` |
| **Frontend UI** | React `18.3.1`, TypeScript `5.6.3`, Vite `6.0.3`, Chart.js `4.4.7` (`react-chartjs-2`, `chartjs-plugin-annotation`), Lucide React |
| **Web Server / Proxy** | Nginx (`nginx:alpine`) |
| **Orchestration** | Docker & Docker Compose |

---

## How MATLAB Code Runs Using GNU Octave

Instead of requiring a licensed desktop MATLAB installation, the backend executes `.m` files directly on Linux using **GNU Octave**, an open-source runtime that is largely syntax- and function-compatible with MATLAB.

### 1. Container Setup (`backend/Dockerfile`)
The backend image is built on `python:3.12-slim` and installs `octave` via `apt-get`, making the headless `octave-cli` binary available to the FastAPI service alongside `/app/matlab/analyze_class.m`.

### 2. Interactive vs. Headless `.m` Scripts
- **`matlab/student_performance.m`** — The original interactive MATLAB v2.0 script designed for console prompts (`input`, `disp`) and desktop plotting.
- **`matlab/analyze_class.m`** — A headless adaptation of the exact same evaluation logic (totals, averages, percentages, pass/fail with a 35-mark subject threshold, `A+`–`F` grading, remarks, tie-aware ranking, subject-wise averages, and class statistics) rewritten to accept file paths via `argv()`, parse JSON with `jsondecode()`, and write structured JSON output.

### 3. Request Execution Flow
```text
React UI (Nginx :3000)
   │  POST /api/analyze  (proxied to backend:8000)
   ▼
FastAPI + Pydantic (backend/main.py)
   │  Validates student names, roll numbers, and 5 subject marks (0–100)
   ▼
Python Bridge (backend/analyzer.py)
   │  Writes temporary input.json and runs:
   │  octave-cli --no-gui --quiet /app/matlab/analyze_class.m input.json output.json
   ▼
GNU Octave (matlab/analyze_class.m)
   │  Reads input.json → runs MATLAB matrix/array calculations → writes output.json
   ▼
FastAPI Response
   └─ Returns JSON analysis to the dashboard (or formats CSV for /api/export-csv)
```

1. **Validation:** `backend/analyzer.py` validates the incoming payload with Pydantic (`StudentInput`: non-empty `name` and `rollNo`, and 5 finite `marks` between `0` and `100` for `Mathematics`, `Physics`, `Chemistry`, `Computer Science`, and `English`).
2. **Isolated Temp I/O:** For each request, `analyze_students()` creates an isolated `tempfile.TemporaryDirectory()`, writes `input.json`, and invokes `octave-cli --no-gui --quiet` via `subprocess.run` with a 30-second timeout.
3. **Output & Cleanup:** `analyze_class.m` writes the computed results to `output.json`. FastAPI reads the JSON, returns it (or converts it into `Student_Performance_Report.csv` for `/api/export-csv`), and the temporary directory is automatically removed.

---

## Run with a Single Command

```bash
docker compose up --build
```

Then open **http://localhost:3000** in your browser.

To stop the containers:

```bash
docker compose down
```

### Running the MATLAB Script Directly (Optional)
If you have GNU Octave or MATLAB installed locally, you can also run the original interactive script directly:

```bash
octave matlab/student_performance.m
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns service status, detected `octave-cli` version, and subject list |
| `GET` | `/api/sample` | Returns a sample dataset of 6 students across 5 subjects |
| `POST` | `/api/analyze` | Executes `matlab/analyze_class.m` via `octave-cli` and returns JSON analysis |
| `POST` | `/api/export-csv` | Executes `matlab/analyze_class.m` and downloads `Student_Performance_Report.csv` |

---

## Project Structure

```text
.
├── backend/
│   ├── analyzer.py          # Pydantic validation, octave-cli runner, CSV generator
│   ├── Dockerfile           # Python 3.12 + GNU Octave image
│   ├── main.py              # FastAPI routes (/api/health, /api/sample, /api/analyze, /api/export-csv)
│   └── requirements.txt     # FastAPI, Uvicorn, Pydantic
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ChartsGrid.tsx
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── types.ts
│   ├── Dockerfile           # Multi-stage Node 20 build -> Nginx Alpine
│   ├── nginx.conf           # Serves SPA and reverse-proxies /api/ to backend:8000
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── matlab/
│   ├── analyze_class.m      # Headless MATLAB/Octave script executed by the backend
│   └── student_performance.m # Original interactive MATLAB v2.0 script
├── docker-compose.yml       # Orchestrates backend and frontend with healthcheck
└── README.md
```
