import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";
import { Bar, Pie } from "react-chartjs-2";
import { AnalysisResponse } from "../types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  annotationPlugin
);

interface ChartsGridProps {
  analysis: AnalysisResponse;
}

const GRADE_COLORS = [
  "#10b981", // A+
  "#34d399", // A
  "#3b82f6", // B
  "#6366f1", // C
  "#f59e0b", // D
  "#fb923c", // E
  "#ef4444", // F
];

export function ChartsGrid({ analysis }: ChartsGridProps) {
  const subjectData = {
    labels: analysis.subjectAverages.map((s) => s.subject),
    datasets: [
      {
        label: "Average Marks",
        data: analysis.subjectAverages.map((s) => s.average),
        backgroundColor: "rgba(59, 130, 246, 0.78)",
        borderColor: "#60a5fa",
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const subjectOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 110,
        ticks: { color: "#94a3b8" },
        grid: { color: "rgba(148, 163, 184, 0.12)" },
        title: { display: true, text: "Average Marks", color: "#94a3b8" },
      },
      x: {
        ticks: { color: "#94a3b8" },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      annotation: {
        annotations: {
          passMarkLine: {
            type: "line" as const,
            yMin: analysis.passMark,
            yMax: analysis.passMark,
            borderColor: "#ef4444",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              display: true,
              content: `Pass Mark (${analysis.passMark})`,
              position: "end" as const,
              backgroundColor: "rgba(239, 68, 68, 0.85)",
              color: "#fff",
              font: { size: 11 },
            },
          },
        },
      },
    },
  };

  const studentData = {
    labels: analysis.students.map((s) => s.name),
    datasets: [
      {
        label: "Total Marks (/ 500)",
        data: analysis.students.map((s) => s.totalMarks),
        backgroundColor: analysis.students.map((s) =>
          s.result === "PASS"
            ? "rgba(16, 185, 129, 0.78)"
            : "rgba(239, 68, 68, 0.78)"
        ),
        borderRadius: 6,
      },
    ],
  };

  const studentOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 500,
        ticks: { color: "#94a3b8" },
        grid: { color: "rgba(148, 163, 184, 0.12)" },
        title: { display: true, text: "Total Marks out of 500", color: "#94a3b8" },
      },
      x: {
        ticks: { color: "#94a3b8" },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  const nonZeroGrades = analysis.gradeDistribution.filter((g) => g.count > 0);
  const gradeData = {
    labels: nonZeroGrades.map((g) => `${g.grade} (${g.count})`),
    datasets: [
      {
        data: nonZeroGrades.map((g) => g.count),
        backgroundColor: nonZeroGrades.map((g) => {
          const idx = analysis.gradeDistribution.findIndex(
            (x) => x.grade === g.grade
          );
          return GRADE_COLORS[idx] ?? "#64748b";
        }),
        borderColor: "#111827",
        borderWidth: 2,
      },
    ],
  };

  const passFailData = {
    labels: [
      `Passed (${analysis.summary.passCount})`,
      `Failed (${analysis.summary.failCount})`,
    ],
    datasets: [
      {
        data: [analysis.summary.passCount, analysis.summary.failCount],
        backgroundColor: ["#10b981", "#ef4444"],
        borderColor: "#111827",
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right" as const,
        labels: { color: "#e2e8f0", boxWidth: 14, padding: 14 },
      },
    },
  };

  return (
    <div className="charts-grid">
      <div className="chart-card">
        <h3>Graph 1: Subject-wise Class Performance</h3>
        <div className="chart-box">
          <Bar data={subjectData} options={subjectOptions} />
        </div>
      </div>

      <div className="chart-card">
        <h3>Graph 2: Student Performance Comparison</h3>
        <div className="chart-box">
          <Bar data={studentData} options={studentOptions} />
        </div>
      </div>

      <div className="chart-card">
        <h3>Graph 3: Class Grade Distribution</h3>
        <div className="chart-box">
          <Pie data={gradeData} options={pieOptions} />
        </div>
      </div>

      <div className="chart-card">
        <h3>Graph 4: Class Pass and Fail Analysis</h3>
        <div className="chart-box">
          <Pie data={passFailData} options={pieOptions} />
        </div>
      </div>
    </div>
  );
}
