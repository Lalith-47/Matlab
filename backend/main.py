from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from analyzer import (
    AnalyzeRequest,
    SUBJECTS,
    analyze_students,
    generate_csv_report,
    get_octave_version,
)

app = FastAPI(
    title="Student Performance Analysis & Class Monitoring API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLE_STUDENTS = [
    {"name": "Aarav Sharma", "rollNo": "CS101", "marks": [94, 91, 88, 97, 90]},
    {"name": "Diya Patel", "rollNo": "CS102", "marks": [85, 82, 79, 88, 84]},
    {"name": "Rohan Verma", "rollNo": "CS103", "marks": [74, 68, 72, 81, 75]},
    {"name": "Sneha Iyer", "rollNo": "CS104", "marks": [62, 58, 65, 70, 66]},
    {"name": "Kabir Nair", "rollNo": "CS105", "marks": [48, 31, 52, 60, 55]},
    {"name": "Meera Joshi", "rollNo": "CS106", "marks": [94, 89, 92, 95, 90]},
]


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "engine": get_octave_version(),
        "subjects": SUBJECTS,
    }


@app.get("/api/sample")
def get_sample_data():
    return {"subjects": SUBJECTS, "students": SAMPLE_STUDENTS}


@app.post("/api/analyze")
def analyze(request: AnalyzeRequest):
    try:
        return analyze_students(request.students)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/export-csv")
def export_csv(request: AnalyzeRequest):
    try:
        analysis = analyze_students(request.students)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    csv_content = generate_csv_report(analysis)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="Student_Performance_Report.csv"'
        },
    )
