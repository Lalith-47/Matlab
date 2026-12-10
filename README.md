# Student Performance Analysis & Class Monitoring System

Web frontend and FastAPI backend for the MATLAB Fundamentals Mini Project (Version 2.0), containerized with Docker Compose.

## Run with a Single Command

```bash
docker compose up --build
```

Then open **http://localhost:3000** in your browser.

To stop:

```bash
docker compose down
```

## Project Structure

- `matlab/student_performance.m` — Original interactive MATLAB v2.0 script
- `matlab/analyze_class.m` — Headless MATLAB/GNU Octave script executed by the backend
- `backend/` — FastAPI service running `octave-cli` on `matlab/analyze_class.m` and serving CSV export
- `frontend/` — React + TypeScript + Chart.js dashboard served via Nginx
- `docker-compose.yml` — Single-command orchestration
