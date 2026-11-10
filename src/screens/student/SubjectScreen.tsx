import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import {
  Activity, AttendanceRecord, AttendanceSession, GradeEntry, Quiz, QuizAttempt, Subject, SubjectPost, Submission,
} from '../../types';
import { ActivitiesTab } from './subject/ActivitiesTab';
import { AttendanceTab } from './subject/AttendanceTab';
import { GradesTab } from './subject/GradesTab';
import { PostsTab } from './subject/PostsTab';
import { QuizzesTab, quizStatus } from './subject/QuizzesTab';

export type StudentStackParams = {
  Materias: undefined;
  Materia: { subjectId: string; subjectName: string };
  Entrega: { activityId: string };
};

type Section = 'activities' | 'quizzes' | 'posts' | 'attendance' | 'grades';

interface SubjectData {
  subject?: Subject;
  activities: Activity[];
  submissions: Submission[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  posts: SubjectPost[];
  sessions: AttendanceSession[];
  attendance: AttendanceRecord[];
  grades: GradeEntry[];
}

const EMPTY: SubjectData = { activities: [], submissions: [], quizzes: [], attempts: [], posts: [], sessions: [], attendance: [], grades: [] };

/** Página de una materia: actividades, cuestionarios, noticias/guías del docente y asistencia por QR. */
export default function SubjectScreen({ route, navigation }: NativeStackScreenProps<StudentStackParams, 'Materia'>) {
  const { subjectId, subjectName } = route.params;
  const user = useAuth((s) => s.user)!;
  const [section, setSection] = useState<Section>('activities');

  const { data, reload } = useAsync<SubjectData>(async () => {
    const courses = await api.getCourses();
    const course = courses.find((c) => c.studentIds.includes(user.id));
    if (!course) return EMPTY;
    const [subjects, activities, submissions, quizzes, attempts, posts, sessions, attendance, grades] = await Promise.all([
      api.getSubjects(),
      api.getActivities(course.id),
      api.getSubmissions(),
      api.getQuizzes(subjectId, course.id),
      api.getQuizAttempts(user.id),
      api.getSubjectPosts(subjectId, course.id),
      api.getAttendanceSessions(subjectId, course.id),
      api.getStudentAttendance(user.id),
      api.getSubjectGrades(subjectId, user.id),
    ]);
    return {
      subject: subjects.find((s) => s.id === subjectId),
      activities: activities.filter((a) => a.subjectId === subjectId),
      submissions: submissions.filter((s) => s.studentId === user.id),
      quizzes,
      attempts,
      posts,
      sessions,
      attendance,
      grades,
    };
  }, EMPTY);

  // Al volver de la pantalla de entrega se refresca el estado de cada actividad.
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const pendingActivities = data.activities.filter((a) => !data.submissions.some((s) => s.activityId === a.id)).length;
  const openQuizzes = data.quizzes.filter(
    (q) => quizStatus(q, data.attempts.find((a) => a.quizId === q.id)) === 'open',
  ).length;

  return (
    <Screen
      header={<AppHeader onBack={navigation.goBack} />}
      title={subjectName}
      subtitle={data.subject?.teacherName}
    >
      <SegmentedTabs<Section>
        value={section}
        onChange={setSection}
        items={[
          { key: 'activities', label: 'Actividades', icon: 'document-text-outline', badge: pendingActivities },
          { key: 'quizzes', label: 'Cuestionarios', icon: 'help-circle-outline', badge: openQuizzes },
          { key: 'posts', label: 'Noticias', icon: 'newspaper-outline' },
          { key: 'grades', label: 'Calificaciones', icon: 'ribbon-outline' },
          { key: 'attendance', label: 'Asistencia', icon: 'qr-code-outline' },
        ]}
      />

      {section === 'activities' && (
        <ActivitiesTab
          activities={data.activities}
          submissions={data.submissions}
          onOpen={(activityId) => navigation.navigate('Entrega', { activityId })}
        />
      )}
      {section === 'quizzes' && <QuizzesTab quizzes={data.quizzes} attempts={data.attempts} />}
      {section === 'posts' && <PostsTab posts={data.posts} />}
      {section === 'grades' && <GradesTab grades={data.grades} />}
      {section === 'attendance' && (
        <AttendanceTab
          subjectId={subjectId}
          subjectName={subjectName}
          sessions={data.sessions}
          records={data.attendance}
          onChanged={reload}
        />
      )}
    </Screen>
  );
}
