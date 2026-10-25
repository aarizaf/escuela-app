import {
  Activity,
  AttendanceRecord,
  Course,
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
  { id: 's1', name: 'Matemáticas' },
  { id: 's2', name: 'Lenguaje' },
];
let activities: Activity[] = [
  {
    id: 'a1', title: 'Taller de álgebra', description: 'Resolver los ejercicios 1 al 10.',
    dueDate: '2026-11-05', courseId: 'c1', subjectId: 's1', teacherId: 'u2',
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
const schedule: ScheduleSlot[] = [
  { id: 'h1', courseId: 'c1', subjectId: 's1', weekday: 1, start: '07:00', end: '08:00' },
  { id: 'h2', courseId: 'c1', subjectId: 's2', weekday: 1, start: '08:00', end: '09:00' },
  { id: 'h3', courseId: 'c1', subjectId: 's1', weekday: 3, start: '09:00', end: '10:00' },
];

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 250));
const uid = () => Math.random().toString(36).slice(2, 10);

export const api = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
    if (!found) throw new Error('Credenciales inválidas');
    const { password: _omit, ...user } = found;
    return wait({ token: `mock-jwt.${user.id}.${Date.now()}`, user });
  },
  getUsers: () => wait(users.map(({ password: _p, ...u }) => u)),
  getSubjects: () => wait(subjects),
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
