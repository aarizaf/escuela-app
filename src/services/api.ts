import {
  Activity,
  AttendanceRecord,
  AcademicSummary,
  Course,
  EnrolledSubject,
  NewsItem,
  ScheduleSlot,
  Subject,
  Submission,
  NewsDraft,
  PeriodAverage,
  ProfilePatch,
  Quiz,
  QuizAttempt,
  SubjectPost,
  User,
} from '../types';

/**
 * Capa de datos. Hoy usa datos en memoria para poder correr la app sin backend.
 * Para producción, reemplaza cada función por llamadas HTTP (ver database/schema.sql)
 * manteniendo las mismas firmas: el resto de la app no cambia.
 */

let users: (User & { password: string })[] = [
  { id: 'u1', name: 'Ana Gómez', email: 'estudiante@colegio.edu', password: '1234', role: 'student', code: 'EST-2026-014', phone: '3001234567' },
  { id: 'u2', name: 'Carlos Ruiz', email: 'profesor@colegio.edu', password: '1234', role: 'teacher' },
  { id: 'u3', name: 'Marta Díaz', email: 'directivo@colegio.edu', password: '1234', role: 'director' },
  { id: 'u4', name: 'Luis Pérez', email: 'luis@colegio.edu', password: '1234', role: 'student', code: 'EST-2026-021' },
];

let courses: Course[] = [{ id: 'c1', name: '9A', studentIds: ['u1', 'u4'] }];
const subjects: Subject[] = [
  { id: 's1', name: 'Matemáticas Especiales', teacherName: 'Prof. Alberto Reyes', accent: '#2F6F7E', icon: 'calculator-outline' },
  { id: 's2', name: 'Idiomas y Lenguaje', teacherName: 'Dra. Carmen Ospina', accent: '#5BA4B5', icon: 'language-outline' },
  { id: 's3', name: 'Historia Universal', teacherName: 'Prof. Jaime Pumarejo', accent: '#8A6A3D', icon: 'earth-outline' },
  { id: 's4', name: 'Ciencias Naturales', teacherName: 'Dra. Lucía Barrios', accent: '#3E8E45', icon: 'flask-outline' },
  { id: 's5', name: 'Inglés', teacherName: 'Prof. Daniel Cortés', accent: '#B3261E', icon: 'chatbubbles-outline' },
  { id: 's6', name: 'Educación Física', teacherName: 'Prof. Mauricio Vega', accent: '#C77700', icon: 'football-outline' },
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
// Enlaces reales para probar la vista previa de las tarjetas.
let news: NewsItem[] = [
  {
    id: 'n1', title: 'Pruebas Saber 11: las claves del éxito de la Humboldt',
    body: 'La rectora de la Humboldt revela las claves de los buenos resultados en las pruebas Saber 11 en Barranquilla.',
    url: 'https://www.alerta.com.co/entretenimiento/barranquilla-claves-del-exito-en-las-pruebas-saber-11-254179',
    publishedAt: '2026-11-03', authorId: 'u3',
  },
  {
    id: 'n2', title: 'Mejor colegio oficial de Colombia, según el ICFES 2026',
    body: 'Celebramos con orgullo el reconocimiento al proyecto educativo de nuestra comunidad Humbolista.',
    url: 'https://www.instagram.com/p/DfLIe3sHxH4/?psln=MWVldnBkOGx3dDhwZw==',
    publishedAt: '2026-10-31', authorId: 'u3',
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

/** Fecha local relativa a hoy ("YYYY-MM-DDTHH:mm"), para que los datos de prueba nunca queden vencidos. */
const inDays = (days: number, hour = 8) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(hour)}:00`;
};

const quizzes: Quiz[] = [
  {
    id: 'q1', subjectId: 's1', courseId: 'c1', title: 'Examen parcial: Vectores en R3',
    description: 'Preguntas de selección múltiple sobre producto punto y cruz.',
    opensAt: inDays(-1), closesAt: inDays(1, 23), durationMinutes: 45, questionCount: 20, maxScore: 5,
  },
  {
    id: 'q2', subjectId: 's1', courseId: 'c1', title: 'Quiz 3: Matrices',
    description: 'Cinco preguntas cortas.', opensAt: inDays(3), closesAt: inDays(3, 18), durationMinutes: 15, questionCount: 5,
  },
  {
    id: 'q3', subjectId: 's1', courseId: 'c1', title: 'Quiz 2: Sistemas lineales',
    description: 'Resolución de sistemas por eliminación.', opensAt: inDays(-10), closesAt: inDays(-9), durationMinutes: 20, questionCount: 8,
  },
  {
    id: 'q4', subjectId: 's3', courseId: 'c1', title: 'Evaluación: Revolución Francesa',
    description: 'Preguntas abiertas y de relación.', opensAt: inDays(5), closesAt: inDays(5, 17), durationMinutes: 40, questionCount: 12,
  },
];
const quizAttempts: QuizAttempt[] = [
  { id: 'qa1', quizId: 'q3', studentId: 'u1', submittedAt: inDays(-10, 9), score: 4.3 },
];

const subjectPosts: SubjectPost[] = [
  {
    id: 'p1', subjectId: 's1', courseId: 'c1', title: 'Guía de estudio: Vectores en R3',
    body: 'Repasen esta guía antes del examen parcial. Incluye ejercicios resueltos.',
    publishedAt: inDays(-2, 10), authorName: 'Prof. Alberto Reyes',
    attachments: [
      { id: 'f1', name: 'Guia_vectores.pdf', url: 'https://example.com/guias/guia_vectores.pdf', kind: 'pdf' },
      { id: 'f2', name: 'Formulario.png', url: 'https://example.com/guias/formulario.png', kind: 'image' },
    ],
  },
  {
    id: 'p2', subjectId: 's1', courseId: 'c1', title: 'Cambio de salón',
    body: 'La clase del jueves será en el laboratorio de informática.', publishedAt: inDays(-5, 14),
    authorName: 'Prof. Alberto Reyes', attachments: [],
  },
  {
    id: 'p3', subjectId: 's3', courseId: 'c1', title: 'Lectura recomendada',
    body: 'Capítulos 4 y 5 del libro de texto para la próxima semana.', publishedAt: inDays(-1, 9),
    authorName: 'Prof. Jaime Pumarejo',
    attachments: [{ id: 'f3', name: 'Capitulos_4_5.pdf', url: 'https://example.com/guias/capitulos.pdf', kind: 'pdf' }],
  },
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
  /** Siempre responde igual exista o no el correo, para no revelar qué cuentas existen. */
  requestPasswordReset: (_email: string) => wait(true),
  async updateProfile(userId: string, patch: ProfilePatch): Promise<User> {
    users = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
    const { password: _omit, ...user } = users.find((u) => u.id === userId)!;
    return wait(user);
  },
  /** Promedio (0-5) por periodo académico; el backend lo calcula con las notas del estudiante. */
  async getAcademicSummary(studentId: string): Promise<AcademicSummary> {
    const averages: Record<string, (number | null)[]> = {
      u1: [4.2, 4.5, 3.9, 4.4],
      u4: [3.5, 3.8, null, null],
    };
    const values = averages[studentId] ?? [null, null, null, null];
    const periods = values.map((average, i) => ({ period: (i + 1) as PeriodAverage['period'], average }));
    const graded = values.filter((v): v is number => v != null);
    const overall = graded.length ? graded.reduce((a, b) => a + b, 0) / graded.length : null;
    return wait({ periods, overall });
  },
  getUsers: () => wait(users.map(({ password: _p, ...u }) => u)),
  getSubjects: () => wait(subjects),
  getQuizzes: (subjectId: string, courseId: string) =>
    wait(quizzes.filter((q) => q.subjectId === subjectId && q.courseId === courseId)),
  getQuizAttempts: (studentId: string) => wait(quizAttempts.filter((a) => a.studentId === studentId)),
  getSubjectPosts: (subjectId: string, courseId: string) =>
    wait(
      subjectPosts
        .filter((p) => p.subjectId === subjectId && p.courseId === courseId)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    ),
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
  /** Solo el rol director puede publicar; el backend real debe validarlo también del lado del servidor. */
  async createNews(draft: NewsDraft, authorId: string) {
    if (users.find((u) => u.id === authorId)?.role !== 'director') throw new Error('Solo la dirección puede publicar noticias');
    const n: NewsItem = { ...draft, id: uid(), authorId, publishedAt: new Date().toISOString().slice(0, 10) };
    news = [n, ...news];
    return wait(n);
  },
};
