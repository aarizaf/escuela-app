import {
  Activity,
  AttendanceRecord,
  Course,
  EnrolledSubject,
  NewsItem,
  ScheduleSlot,
  Subject,
  Submission,
  User,
} from '../types';

/**
 * Capa de datos. Hoy usa datos en memoria para poder correr la app sin backend.
 * Para producción, reemplaza cada función por llamadas HTTP (ver database/schema.sql)
 * manteniendo las mismas firmas: el resto de la app no cambia.
 */

const users: (User & { password: string })[] = [
  { id: 'u1', name: 'Ana Gómez', email: 'estudiante@colegio.edu', password: '1234', role: 'student' },
  { id: 'u2', name: 'Carlos Ruiz', email: 'profesor@colegio.edu', password: '1234', role: 'teacher' },
  { id: 'u3', name: 'Marta Díaz', email: 'directivo@colegio.edu', password: '1234', role: 'director' },
  { id: 'u4', name: 'Luis Pérez', email: 'luis@colegio.edu', password: '1234', role: 'student' },
];

let courses: Course[] = [{ id: 'c1', name: '9A', studentIds: ['u1', 'u4'] }];
const subjects: Subject[] = [
  { id: 's1', name: 'Matemáticas Especiales', teacherName: 'Prof. Alberto Reyes', accent: '#2F6F7E' },
  { id: 's2', name: 'Idiomas y Lenguaje', teacherName: 'Dra. Carmen Ospina', accent: '#5BA4B5' },
  { id: 's3', name: 'Historia Universal', teacherName: 'Prof. Jaime Pumarejo', accent: '#8A6A3D' },
  { id: 's4', name: 'Ciencias Naturales', teacherName: 'Dra. Lucía Barrios', accent: '#3E8E45' },
  { id: 's5', name: 'Inglés', teacherName: 'Prof. Daniel Cortés', accent: '#B3261E' },
  { id: 's6', name: 'Educación Física', teacherName: 'Prof. Mauricio Vega', accent: '#C77700' },
];
// Avance mock por materia; en producción lo calcula el backend.
const progressBySubject: Record<string, number> = { s1: 82, s2: 74, s3: 90, s4: 68, s5: 88, s6: 95 };
let activities: Activity[] = [
  {
    id: 'a1', title: 'Taller de álgebra', description: 'Resolver los ejercicios 1 al 10.',
    dueDate: '2026-11-05T23:59', maxScore: 5, courseId: 'c1', subjectId: 's1', teacherId: 'u2',
  },
  {
    id: 'a2', title: 'Ensayo sobre la Revolución Francesa', description: 'Entrega un ensayo de 2 páginas en PDF.',
    dueDate: '2026-11-08T23:59', maxScore: 5, courseId: 'c1', subjectId: 's3', teacherId: 'u2',
  },
  {
    id: 'a3', title: 'Informe de laboratorio', description: 'Sube las fotos y conclusiones de la práctica.',
    dueDate: '2026-11-10', courseId: 'c1', subjectId: 's4', teacherId: 'u2',
  },
];
let submissions: Submission[] = [];
let attendance: AttendanceRecord[] = [];
let news: NewsItem[] = [
  {
    id: 'n1', title: 'Bienvenidos al nuevo periodo', body: 'Las clases inician el lunes a las 7:00 a. m.',
    publishedAt: '2026-10-20', authorId: 'u3',
  },
];
// Jornada de 7:00 a 17:00 en bloques de una hora, con almuerzo de 12:00 a 13:00 (sin clase).
const HOURS = ['07', '08', '09', '10', '11', '13', '14', '15', '16'];
const WEEK: Record<ScheduleSlot['weekday'], (string | null)[]> = {
  1: ['s1', 's2', 's4', 's3', 's5', 's1', 's6', 's2', null],
  2: ['s5', 's1', 's2', 's4', 's3', 's6', 's1', null, 's2'],
  3: ['s1', 's3', 's5', 's2', 's4', 's1', 's2', 's3', 's6'],
  4: ['s2', 's5', 's1', 's6', 's3', 's4', 's5', 's1', null],
  5: ['s3', 's4', 's2', 's1', 's5', 's6', 's3', null, null],
};
const schedule: ScheduleSlot[] = ([1, 2, 3, 4, 5] as const).flatMap((weekday) =>
  WEEK[weekday].flatMap((subjectId, i) =>
    subjectId
      ? [{
          id: `h${weekday}${i}`, courseId: 'c1', subjectId, weekday,
          start: `${HOURS[i]}:00`, end: `${String(Number(HOURS[i]) + 1).padStart(2, '0')}:00`,
        }]
      : [],
  ),
);

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 250));
const uid = () => Math.random().toString(36).slice(2, 10);

export const api = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
    if (!found) throw new Error('Credenciales inválidas');
    const { password: _omit, ...user } = found;
    return wait({ token: `mock-jwt.${user.id}.${Date.now()}`, user });
  },
  /** Siempre responde igual exista o no el correo, para no revelar qué cuentas existen. */
  requestPasswordReset: (_email: string) => wait(true),
  getUsers: () => wait(users.map(({ password: _p, ...u }) => u)),
  getSubjects: () => wait(subjects),
  async getEnrolledSubjects(studentId: string): Promise<EnrolledSubject[]> {
    const enrolled = courses.some((c) => c.studentIds.includes(studentId));
    return wait(enrolled ? subjects.map((s) => ({ ...s, progress: progressBySubject[s.id] ?? 0 })) : []);
  },
  getCourses: () => wait(courses),
  async createCourse(name: string) {
    const c: Course = { id: uid(), name, studentIds: [] };
    courses = [...courses, c];
    return wait(c);
  },
  async enrollStudent(courseId: string, studentId: string) {
    courses = courses.map((c) =>
      c.id === courseId && !c.studentIds.includes(studentId)
        ? { ...c, studentIds: [...c.studentIds, studentId] }
        : c,
    );
    return wait(true);
  },
  getActivities: (courseId?: string) =>
    wait(courseId ? activities.filter((a) => a.courseId === courseId) : activities),
  async createActivity(a: Omit<Activity, 'id'>) {
    const created = { ...a, id: uid() };
    activities = [created, ...activities];
    return wait(created);
  },
  getSubmissions: (activityId?: string) =>
    wait(activityId ? submissions.filter((s) => s.activityId === activityId) : submissions),
  async submitActivity(activityId: string, studentId: string, fileUri?: string) {
    const s: Submission = { id: uid(), activityId, studentId, fileUri, submittedAt: new Date().toISOString() };
    submissions = [...submissions, s];
    return wait(s);
  },
  async gradeSubmission(id: string, grade: number, feedback: string) {
    submissions = submissions.map((s) => (s.id === id ? { ...s, grade, feedback } : s));
    return wait(true);
  },
  async saveAttendance(records: Omit<AttendanceRecord, 'id'>[]) {
    attendance = [
      ...attendance.filter((a) => !records.some((r) => r.studentId === a.studentId && r.date === a.date)),
      ...records.map((r) => ({ ...r, id: uid() })),
    ];
    return wait(true);
  },
  getSchedule: (courseId: string) => wait(schedule.filter((s) => s.courseId === courseId)),
  getNews: () => wait([...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))),
  async createNews(title: string, body: string, authorId: string) {
    const n: NewsItem = { id: uid(), title, body, authorId, publishedAt: new Date().toISOString().slice(0, 10) };
    news = [n, ...news];
    return wait(n);
  },
};
