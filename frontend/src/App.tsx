import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { ChartsGrid } from "./components/ChartsGrid";
import { AnalysisResponse, StudentInput } from "./types";

const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Computer Science",
  "English",
];

const emptyStudent = (index: number): StudentInput => ({
  name: "",
  rollNo: `R${String(index + 1).padStart(3, "0")}`,
  marks: [0, 0, 0, 0, 0],
});

export default function App() {
  const [students, setStudents] = useState<StudentInput[]>([emptyStudent(0)]);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState<"ALL" | "PASS" | "FAIL">("ALL");

  const runAnalysis = async (payload: StudentInput[]) => {
    setError(null);
    for (let i = 0; i < payload.length; i++) {
      const s = payload[i];
      if (!s.name.trim()) {
        setError(`Student ${i + 1}: Name cannot be empty.`);
        return;
      }
      if (!s.rollNo.trim()) {
        setError(`Student ${i + 1}: Roll number cannot be empty.`);
        return;
      }
      for (let j = 0; j < 5; j++) {
        const m = s.marks[j];
        if (!Number.isFinite(m) || m < 0 || m > 100) {
          setError(
            `Student ${i + 1} (${SUBJECTS[j]}): Marks must be between 0 and 100.`
          );
          return;
        }
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: payload }),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        throw new Error(detail?.detail?.[0]?.msg || "Analysis failed.");
      }
      const data: AnalysisResponse = await res.json();
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run analysis.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/sample");
      if (!res.ok) throw new Error("Failed to load sample data.");
      const data = await res.json();
      setStudents(data.students);
      await runAnalysis(data.students);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample.");
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSample();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportCsv = async () => {
    setError(null);
    try {
      const res = await fetch("/api/export-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students }),
      });
      if (!res.ok) throw new Error("Failed to generate CSV report.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Student_Performance_Report.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV export failed.");
    }
  };

  const updateStudentField = (
    idx: number,
    field: "name" | "rollNo",
    value: string
  ) => {
    setStudents((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const updateMark = (studentIdx: number, subjIdx: number, raw: string) => {
    const num = raw === "" ? 0 : Number(raw);
    setStudents((prev) =>
      prev.map((s, i) => {
        if (i !== studentIdx) return s;
        const nextMarks = [...s.marks] as [number, number, number, number, number];
        nextMarks[subjIdx] = num;
        return { ...s, marks: nextMarks };
      })
    );
  };

  const addStudent = () => {
    setStudents((prev) => [...prev, emptyStudent(prev.length)]);
  };

  const removeStudent = (idx: number) => {
    if (students.length <= 1) return;
    setStudents((prev) => prev.filter((_, i) => i !== idx));
  };

  const filteredResults = useMemo(() => {
    if (!analysis) return [];
    const q = search.trim().toLowerCase();
    return analysis.students
      .filter((s) => {
        if (resultFilter !== "ALL" && s.result !== resultFilter) return false;
        if (
          q &&
          !s.name.toLowerCase().includes(q) &&
          !s.rollNo.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.rank - b.rank);
  }, [analysis, search, resultFilter]);

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1>Student Performance Analysis & Class Monitoring</h1>
          <p className="subtitle">
            MATLAB Fundamentals Mini Project v2.0 &bull; Interactive Web Dashboard
          </p>
        </div>
        <div className="actions">
          <button className="btn" onClick={loadSample} disabled={loading}>
            <Sparkles size={16} />
            Load Sample Class
          </button>
          <button className="btn" onClick={addStudent} disabled={loading}>
            <Plus size={16} />
            Add Student
          </button>
          <button
            className="btn btn-success"
            onClick={exportCsv}
            disabled={loading || students.length === 0}
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            className="btn btn-primary"
            onClick={() => runAnalysis(students)}
            disabled={loading}
          >
            <Play size={16} />
            {loading ? "Analyzing..." : "Run Analysis"}
          </button>
        </div>
      </header>

      {error && <div className="alert-error">{error}</div>}

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Users size={18} />
            Student Marks Entry ({students.length}{" "}
            {students.length === 1 ? "Student" : "Students"})
          </h2>
          <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Pass mark: 35 / 100 per subject
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Roll Number</th>
                {SUBJECTS.map((subj) => (
                  <th key={subj}>{subj}</th>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <input
                      type="text"
                      className="input-name"
                      placeholder="Student name"
                      value={s.name}
                      onChange={(e) =>
                        updateStudentField(idx, "name", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="input-roll"
                      placeholder="Roll No"
                      value={s.rollNo}
                      onChange={(e) =>
                        updateStudentField(idx, "rollNo", e.target.value)
                      }
                    />
                  </td>
                  {SUBJECTS.map((subj, j) => (
                    <td key={subj}>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        value={s.marks[j]}
                        onChange={(e) => updateMark(idx, j, e.target.value)}
                      />
                    </td>
                  ))}
                  <td>
                    <button
                      className="btn btn-danger-ghost"
                      title="Remove student"
                      onClick={() => removeStudent(idx)}
                      disabled={students.length <= 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {analysis && (
        <>
          <section className="summary-grid">
            <div className="stat-card">
              <div className="stat-label">Total Students</div>
              <div className="stat-value">{analysis.summary.totalStudents}</div>
              <div className="stat-sub">
                Passed: {analysis.summary.passCount} &bull; Failed:{" "}
                {analysis.summary.failCount}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Class Average</div>
              <div className="stat-value">
                {analysis.summary.classAverage.toFixed(2)}%
              </div>
              <div className="stat-sub">
                Pass Rate: {analysis.summary.passPercentage.toFixed(2)}%
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Class Topper</div>
              <div className="stat-value" style={{ color: "var(--success)" }}>
                {analysis.summary.highestPercentage.toFixed(2)}%
              </div>
              <div className="stat-sub">{analysis.summary.classTopper}</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Lowest Scorer</div>
              <div className="stat-value" style={{ color: "var(--warning)" }}>
                {analysis.summary.lowestPercentage.toFixed(2)}%
              </div>
              <div className="stat-sub">{analysis.summary.lowestScorer}</div>
            </div>
          </section>

          <ChartsGrid analysis={analysis} />

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BarChart3 size={18} />
                Individual Student Results & Rankings
              </h2>
              <div className="toolbar">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search name or roll no..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="select-filter"
                  value={resultFilter}
                  onChange={(e) =>
                    setResultFilter(e.target.value as "ALL" | "PASS" | "FAIL")
                  }
                >
                  <option value="ALL">All Results</option>
                  <option value="PASS">PASS Only</option>
                  <option value="FAIL">FAIL Only</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Roll No</th>
                    {analysis.subjects.map((subj) => (
                      <th key={subj}>{subj}</th>
                    ))}
                    <th>Total / 500</th>
                    <th>Average</th>
                    <th>Percentage</th>
                    <th>Result</th>
                    <th>Grade</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((r) => (
                    <tr key={`${r.rollNo}-${r.index}`}>
                      <td>#{r.rank}</td>
                      <td style={{ fontWeight: 600 }}>{r.name}</td>
                      <td>{r.rollNo}</td>
                      {r.marks.map((m, idx) => (
                        <td
                          key={idx}
                          className={m < analysis.passMark ? "mark-fail" : ""}
                        >
                          {m}
                        </td>
                      ))}
                      <td>{r.totalMarks.toFixed(2)}</td>
                      <td>{r.averageMarks.toFixed(2)}</td>
                      <td>{r.percentage.toFixed(2)}%</td>
                      <td>
                        <span
                          className={`badge ${
                            r.result === "PASS" ? "badge-pass" : "badge-fail"
                          }`}
                        >
                          {r.result}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-grade">{r.grade}</span>
                      </td>
                      <td>{r.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
