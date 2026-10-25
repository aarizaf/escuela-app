export type Role = 'student' | 'teacher' | 'director';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Course {
  id: string;
  name: string; // ej. "9A"
  studentIds: string[];
}

export interface Subject {
  id: string;
  name: string;
  teacherName?: string;
  imageUrl?: string; // portada de la materia; sin ella se muestra un fondo de color
  accent?: string;
}

/** Materia inscrita por un estudiante, con su avance académico (0-100). */
export interface EnrolledSubject extends Subject {
  progress: number;
}

export interface TeachingAssignment {
  id: string;
  teacherId: string;
  subjectId: string;
  courseId: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO; con hora ("2026-11-05T23:59") o solo fecha
  maxScore?: number; // puntaje máximo, por defecto 5.0
  courseId: string;
  subjectId: string;
  teacherId: string;
}

export interface Submission {
  id: string;
  activityId: string;
  studentId: string;
  fileUri?: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'excused';

export interface AttendanceRecord {
  id: string;
  courseId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export interface ScheduleSlot {
  id: string;
  courseId: string;
  subjectId: string;
  weekday: 1 | 2 | 3 | 4 | 5;
  start: string; // "07:00"
  end: string;
}

export interface NewsItem {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  authorId: string;
}
