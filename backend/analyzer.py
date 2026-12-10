import json
import math
import os
import subprocess
import tempfile
from pathlib import Path
from typing import List
from pydantic import BaseModel, Field, field_validator

SUBJECTS = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Computer Science",
    "English",
]

MATLAB_SCRIPT_PATH = Path(
    os.environ.get("MATLAB_SCRIPT_PATH", "/app/matlab/analyze_class.m")
)


class StudentInput(BaseModel):
    name: str = Field(..., min_length=1)
    rollNo: str = Field(..., min_length=1)
    marks: List[float] = Field(..., min_length=5, max_length=5)

    @field_validator("name", "rollNo")
    @classmethod
    def must_not_be_blank(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Field cannot be empty.")
        return trimmed

    @field_validator("marks")
    @classmethod
    def validate_marks(cls, v: List[float]) -> List[float]:
        if len(v) != 5:
            raise ValueError("Exactly 5 subject marks are required.")
        for m in v:
            if not math.isfinite(m) or m < 0 or m > 100:
                raise ValueError("Marks must be finite numbers between 0 and 100.")
        return [float(m) for m in v]


class AnalyzeRequest(BaseModel):
    students: List[StudentInput] = Field(..., min_length=1)


def get_octave_version() -> str:
    proc = subprocess.run(
        ["octave-cli", "--version"],
        capture_output=True,
        text=True,
        check=True,
        timeout=10,
    )
    first_line = proc.stdout.strip().splitlines()[0] if proc.stdout else "GNU Octave"
    return first_line


def analyze_students(students: List[StudentInput]) -> dict:
    if not MATLAB_SCRIPT_PATH.is_file():
        raise RuntimeError(f"MATLAB/Octave script not found: {MATLAB_SCRIPT_PATH}")

    payload = {
        "students": [
            {"name": s.name, "rollNo": s.rollNo, "marks": s.marks} for s in students
        ]
    }

    with tempfile.TemporaryDirectory() as tmpdir:
        input_path = Path(tmpdir) / "input.json"
        output_path = Path(tmpdir) / "output.json"
        input_path.write_text(json.dumps(payload), encoding="utf-8")

        proc = subprocess.run(
            [
                "octave-cli",
                "--no-gui",
                "--quiet",
                str(MATLAB_SCRIPT_PATH),
                str(input_path),
                str(output_path),
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )

        if proc.returncode != 0:
            err_msg = proc.stderr.strip() or proc.stdout.strip() or "Octave execution failed."
            raise RuntimeError(f"Octave error: {err_msg}")

        if not output_path.is_file():
            raise RuntimeError("Octave did not produce output JSON.")

        return json.loads(output_path.read_text(encoding="utf-8"))


def generate_csv_report(analysis: dict) -> str:
    lines = ["Name,Roll Number,Total,Average,Percentage,Result,Grade,Rank,Remarks"]
    for r in analysis["students"]:
        csv_name = r["name"].replace('"', '""')
        csv_roll = r["rollNo"].replace('"', '""')
        lines.append(
            f'"{csv_name}","{csv_roll}",{r["totalMarks"]:.2f},{r["averageMarks"]:.2f},'
            f'{r["percentage"]:.2f},"{r["result"]}","{r["grade"]}",{r["rank"]},"{r["remark"]}"'
        )
    return "\n".join(lines) + "\n"
