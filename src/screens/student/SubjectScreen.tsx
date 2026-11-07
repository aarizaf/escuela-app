import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { Activity, Quiz, QuizAttempt, Subject, SubjectPost, Submission } from '../../types';
import { ActivitiesTab } from './subject/ActivitiesTab';
import { PostsTab } from './subject/PostsTab';
import { QuizzesTab, quizStatus } from './subject/QuizzesTab';

export type StudentStackParams = {
  Materias: undefined;
  Materia: { subjectId: string; subjectName: string };
  Entrega: { activityId: string };
};

type Section = 'activities' | 'quizzes' | 'posts';

interface SubjectData {
  subject?: Subject;
  activities: Activity[];
  submissions: Submission[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  posts: SubjectPost[];
}

const EMPTY: SubjectData = { activities: [], submissions: [], quizzes: [], attempts: [], posts: [] };

/** Página de una materia: actividades, cuestionarios y noticias/guías del docente. */
export default function SubjectScreen({ route, navigation }: NativeStackScreenProps<StudentStackParams, 'Materia'>) {
  const { subjectId, subjectName } = route.params;
  const user = useAuth((s) => s.user)!;
  const [section, setSection] = useState<Section>('activities');

  const { data, reload } = useAsync<SubjectData>(async () => {
    const courses = await api.getCourses();
    const course = courses.find((c) => c.studentIds.includes(user.id));
    if (!course) return EMPTY;
    const [subjects, activities, submissions, quizzes, attempts, posts] = await Promise.all([
      api.getSubjects(),
      api.getActivities(course.id),
      api.getSubmissions(),
      api.getQuizzes(subjectId, course.id),
      api.getQuizAttempts(user.id),
      api.getSubjectPosts(subjectId, course.id),
    ]);
    return {
      subject: subjects.find((s) => s.id === subjectId),
      activities: activities.filter((a) => a.subjectId === subjectId),
      submissions: submissions.filter((s) => s.studentId === user.id),
      quizzes,
      attempts,
      posts,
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
          { key: 'activities', label: 'Actividades', badge: pendingActivities },
          { key: 'quizzes', label: 'Cuestionarios', badge: openQuizzes },
          { key: 'posts', label: 'Noticias' },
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
    </Screen>
  );
}
