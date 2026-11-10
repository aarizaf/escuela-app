import {
  Activity,
  AttendanceRecord,
  AttendanceSession,
  AcademicSummary,
  Course,
  GradeEntry,
  EnrolledSubject,
  NewsItem,
  ScheduleSlot,
  Subject,
  Submission,
  NewsDraft,
  PeriodAverage,
  QrCheckIn,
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

/** Fecha local con segundos ("YYYY-MM-DDTHH:mm:ss"); se compara como texto con otras fechas ISO locales. */
const localIso = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};
/**
 * DEMO: sin backend no hay estado compartido entre el teléfono del docente y el del estudiante, así que el QR
 * lleva la clase completa y una firma. Esta firma NO es segura (el secreto viaja en la app): en producción el
 * servidor genera y valida los tokens y esto desaparece.
 */
const QR_SECRET = 'demo-secret-no-usar-en-produccion';
const sign = (text: string) => {
  let h = 0x811c9dc5; // FNV-1a de 32 bits
  for (const ch of `${QR_SECRET}|${text}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16);
};
export const qrPayload = (s: AttendanceSession) => {
  const body = ['ATT1', s.id, s.token, s.subjectId, s.courseId, s.startsAt, s.expiresAt].join('|');
  return `${body}|${sign(body)}`;
};

const randomToken = () => Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 8)).join('');

// Clases pasadas de Matemáticas con QR ya vencido: Ana asistió a 4 de 5, Luis a 3.
const pastSession = (n: number): AttendanceSession => {
  const start = new Date();
  start.setDate(start.getDate() - n * 2);
  start.setHours(7, 0, 0, 0);
  return {
    id: `as${n}`, courseId: 'c1', subjectId: 's1', teacherId: 'u2',
    startsAt: localIso(start), expiresAt: localIso(new Date(start.getTime() + 15 * 60_000)), token: `tok${n}`,
  };
};
const attendanceSessions: AttendanceSession[] = [1, 2, 3, 4, 5].map(pastSession);
attendance = [
  ...attendance,
  ...attendanceSessions.flatMap((s, i) =>
    (['u1', 'u4'] as const)
      .filter((studentId) => !(studentId === 'u1' && i === 2) && !(studentId === 'u4' && i > 2))
      .map((studentId): AttendanceRecord => ({
        id: `ar-${s.id}-${studentId}`, courseId: s.courseId, studentId, date: s.startsAt.slice(0, 10),
        status: 'present', subjectId: s.subjectId, sessionId: s.id, markedAt: s.startsAt, method: 'qr',
      })),
  ),
];

// Notas de prueba (año lectivo: P1 feb-abr, P2 abr-jun, P3 jul-sep, P4 oct-nov).
const grades: GradeEntry[] = [
  { id: 'g1', studentId: 'u1', subjectId: 's1', period: 1, title: 'Taller 1: Álgebra', score: 4.5, publishedAt: '2026-02-27' },
  { id: 'g2', studentId: 'u1', subjectId: 's1', period: 1, title: 'Quiz 1', score: 4.0, publishedAt: '2026-03-13' },
  { id: 'g3', studentId: 'u1', subjectId: 's1', period: 1, title: 'Examen del periodo', score: 4.2, publishedAt: '2026-04-10', comment: 'Buen manejo de ecuaciones.' },
  { id: 'g4', studentId: 'u1', subjectId: 's1', period: 2, title: 'Taller 2: Funciones', score: 4.8, publishedAt: '2026-05-08' },
  { id: 'g5', studentId: 'u1', subjectId: 's1', period: 2, title: 'Quiz 2', score: 4.3, publishedAt: '2026-05-22' },
  { id: 'g6', studentId: 'u1', subjectId: 's1', period: 2, title: 'Examen del periodo', score: 4.4, publishedAt: '2026-06-12' },
  { id: 'g7', studentId: 'u1', subjectId: 's1', period: 3, title: 'Taller 3: Matrices', score: 3.5, publishedAt: '2026-08-14', comment: 'Revisar la multiplicación de matrices.' },
  { id: 'g8', studentId: 'u1', subjectId: 's1', period: 3, title: 'Quiz 3', score: 4.0, publishedAt: '2026-08-28' },
  { id: 'g9', studentId: 'u1', subjectId: 's1', period: 3, title: 'Examen del periodo', score: 3.9, publishedAt: '2026-09-18' },
  { id: 'g10', studentId: 'u1', subjectId: 's1', period: 4, title: 'Taller 4: Vectores', score: 4.6, publishedAt: '2026-10-23' },
  { id: 'g11', studentId: 'u1', subjectId: 's3', period: 1, title: 'Ensayo: Edad Media', score: 4.7, publishedAt: '2026-03-20' },
  { id: 'g12', studentId: 'u1', subjectId: 's3', period: 2, title: 'Exposición', score: 4.4, publishedAt: '2026-05-29' },
  { id: 'g13', studentId: 'u1', subjectId: 's3', period: 3, title: 'Evaluación escrita', score: 2.8, publishedAt: '2026-09-04', comment: 'Conviene repasar las causas de la Revolución Industrial.' },
  { id: 'g14', studentId: 'u1', subjectId: 's4', period: 1, title: 'Informe de laboratorio 1', score: 3.9, publishedAt: '2026-03-27' },
  { id: 'g15', studentId: 'u1', subjectId: 's4', period: 2, title: 'Informe de laboratorio 2', score: 4.1, publishedAt: '2026-06-05' },
  { id: 'g16', studentId: 'u4', subjectId: 's1', period: 1, title: 'Taller 1: Álgebra', score: 3.5, publishedAt: '2026-02-27' },
  { id: 'g17', studentId: 'u4', subjectId: 's1', period: 2, title: 'Taller 2: Funciones', score: 3.8, publishedAt: '2026-05-08' },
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
  /** Notas publicadas por el docente al estudiante en una materia, de los 4 periodos. */
  getSubjectGrades: (subjectId: string, studentId: string) =>
    wait(grades.filter((g) => g.subjectId === subjectId && g.studentId === studentId)),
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
      // El guardado manual no pisa los registros hechos por QR.
      ...attendance.filter((a) => a.sessionId || !records.some((r) => r.studentId === a.studentId && r.date === a.date)),
      ...records.map((r) => ({ ...r, id: uid(), method: 'manual' as const })),
    ];
    return wait(true);
  },
  getAttendanceSessions: (subjectId: string, courseId: string) =>
    wait(
      attendanceSessions
        .filter((s) => s.subjectId === subjectId && s.courseId === courseId)
        .sort((a, b) => b.startsAt.localeCompare(a.startsAt)),
    ),
  getStudentAttendance: (studentId: string) =>
    wait(attendance.filter((a) => a.studentId === studentId && a.sessionId)),
  getSessionCheckIns: (sessionId: string) => wait(attendance.filter((a) => a.sessionId === sessionId)),
  /** El docente abre una clase y obtiene el QR (válido unos minutos). Solo rol docente. */
  async createAttendanceSession(teacherId: string, courseId: string, subjectId: string, minutes = 15) {
    if (users.find((u) => u.id === teacherId)?.role !== 'teacher') throw new Error('Solo un docente puede generar el QR');
    const now = new Date();
    const session: AttendanceSession = {
      id: uid(), courseId, subjectId, teacherId,
      startsAt: localIso(now), expiresAt: localIso(new Date(now.getTime() + minutes * 60_000)), token: randomToken(),
    };
    attendanceSessions.push(session);
    return wait(session);
  },
  /**
   * Registra la asistencia al escanear el QR. El backend real debe repetir estas validaciones:
   * el cliente nunca decide si una asistencia es válida.
   */
  async markAttendanceByQr(studentId: string, payload: string, expectedSubjectId?: string): Promise<QrCheckIn> {
    const parts = payload.trim().split('|');
    if (parts[0] !== 'ATT1' || parts.length !== 8) throw new Error('Este código QR no es de asistencia.');
    const [, sessionId, token, subjectId, courseId, startsAt, expiresAt, signature] = parts as [string, ...string[]];
    if (sign(parts.slice(0, 7).join('|')) !== signature) throw new Error('Código QR no válido.');
    let session = attendanceSessions.find((s) => s.id === sessionId);
    if (!session) {
      // Clase creada en otro dispositivo (demo): se registra aquí para que aparezca en el historial.
      session = { id: sessionId, courseId, subjectId, teacherId: '', startsAt, expiresAt, token };
      attendanceSessions.push(session);
    }
    if (localIso(new Date()) > session.expiresAt) throw new Error('El código QR ya venció. Pide al docente que genere uno nuevo.');
    if (expectedSubjectId && session.subjectId !== expectedSubjectId) throw new Error('Este QR es de otra materia.');
    if (!courses.find((c) => c.id === session.courseId)?.studentIds.includes(studentId)) {
      throw new Error('No perteneces al curso de esta clase.');
    }
    if (attendance.some((a) => a.sessionId === session.id && a.studentId === studentId)) {
      throw new Error('Ya registraste tu asistencia en esta clase.');
    }
    const now = new Date();
    const record: AttendanceRecord = {
      id: uid(), courseId: session.courseId, studentId, date: localIso(now).slice(0, 10), status: 'present',
      subjectId: session.subjectId, sessionId: session.id, markedAt: localIso(now), method: 'qr',
    };
    attendance = [...attendance, record];
    return wait({ session, record });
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
