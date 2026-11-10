export type Role = 'student' | 'teacher' | 'director';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatarUri?: string;
  code?: string; // código estudiantil / de empleado
}

/** Datos del perfil que el usuario puede editar. */
export type ProfilePatch = Partial<Pick<User, 'name' | 'phone' | 'avatarUri'>>;

export interface PeriodAverage {
  period: 1 | 2 | 3 | 4;
  average: number | null; // escala 0-5; null = aún sin notas
}

/** Nota que el docente publica a un estudiante dentro de un periodo de una materia (escala 0-5). */
export interface GradeEntry {
  id: string;
  studentId: string;
  subjectId: string;
  period: 1 | 2 | 3 | 4;
  title: string; // "Taller 1", "Parcial"…
  score: number;
  publishedAt: string; // YYYY-MM-DD
  comment?: string;
}

export interface AcademicSummary {
  periods: PeriodAverage[];
  overall: number | null;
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
  imageUrl?: string; // portada de la materia; sin ella se usa la local o un fondo de color
  accent?: string;
  icon?: string; // nombre de ícono Ionicons para la portada de respaldo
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
  subjectId?: string; // presente cuando la asistencia se registró por una sesión de clase
  sessionId?: string;
  markedAt?: string; // ISO con hora
  method?: 'qr' | 'manual';
}

/** Clase para la que el docente genera un QR; el QR solo sirve hasta `expiresAt`. */
export interface AttendanceSession {
  id: string;
  courseId: string;
  subjectId: string;
  teacherId: string;
  startsAt: string; // ISO con hora
  expiresAt: string;
  token: string; // secreto que viaja dentro del QR
}

/** Resultado de escanear el QR: la clase y la hora a la que quedó registrada. */
export interface QrCheckIn {
  session: AttendanceSession;
  record: AttendanceRecord;
}

export interface ScheduleSlot {
  id: string;
  courseId: string;
  subjectId: string;
  weekday: 1 | 2 | 3 | 4 | 5;
  start: string; // "07:00"
  end: string;
}

/** Noticia del sitio web del instituto: se muestra como tarjeta y abre `url` al tocarla. */
export interface NewsItem {
  id: string;
  title: string;
  body: string; // resumen corto
  url: string; // enlace a la noticia en la web (http/https)
  imageUrl?: string;
  publishedAt: string;
  authorId: string;
}

export type NewsDraft = Pick<NewsItem, 'title' | 'body' | 'url' | 'imageUrl'>;

export interface Quiz {
  id: string;
  subjectId: string;
  courseId: string;
  title: string;
  description: string;
  opensAt: string; // ISO con hora ("2026-11-10T08:00")
  closesAt: string;
  durationMinutes: number;
  questionCount: number;
  maxScore?: number; // por defecto 5.0
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  submittedAt: string;
  score?: number; // se llena cuando el docente/sistema califica
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  kind: 'pdf' | 'doc' | 'image' | 'other';
}

/** Guía o noticia que el docente publica dentro de una materia. */
export interface SubjectPost {
  id: string;
  subjectId: string;
  courseId: string;
  title: string;
  body: string;
  publishedAt: string; // ISO
  authorName: string;
  attachments: Attachment[];
}
