export interface StudentInput {
  name: string;
  rollNo: string;
  marks: [number, number, number, number, number];
}

export interface AnalyzedStudent {
  index: number;
  name: string;
  rollNo: string;
  marks: number[];
  totalMarks: number;
  averageMarks: number;
  percentage: number;
  result: "PASS" | "FAIL";
  grade: string;
  remark: string;
  rank: number;
}

export interface ClassSummary {
  totalStudents: number;
  classAverage: number;
  highestPercentage: number;
  lowestPercentage: number;
  classTopper: string;
  lowestScorer: string;
  passCount: number;
  failCount: number;
  passPercentage: number;
}

export interface SubjectAverage {
  subject: string;
  average: number;
}

export interface GradeCount {
  grade: string;
  count: number;
}

export interface AnalysisResponse {
  subjects: string[];
  passMark: number;
  students: AnalyzedStudent[];
  summary: ClassSummary;
  subjectAverages: SubjectAverage[];
  gradeDistribution: GradeCount[];
}
