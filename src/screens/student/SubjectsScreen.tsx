import { NavigationProp, ParamListBase, useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Appear } from '../../components/Appear';
import { AppHeader } from '../../components/AppHeader';
import { QrScannerModal } from '../../components/QrScannerModal';
import { SearchBar } from '../../components/SearchBar';
import { SubjectCarousel } from '../../components/SubjectCarousel';
import { Empty, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import {
  Activity, EnrolledSubject, Quiz, QuizAttempt, ScheduleSlot, Submission,
} from '../../types';
import { formatDue } from '../../utils/date';
import { QuickActions } from './home/QuickActions';
import { TodayClasses } from './home/TodayClasses';
import { UpcomingItems } from './home/UpcomingItems';
import { StudentStackParams } from './SubjectScreen';

/** Minúsculas y sin tildes: "Matemáticas" coincide con "matematicas". */
const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

interface HomeData {
  subjects: EnrolledSubject[];
  slots: ScheduleSlot[];
  activities: Activity[];
  submissions: Submission[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
}

const EMPTY: HomeData = { subjects: [], slots: [], activities: [], submissions: [], quizzes: [], attempts: [] };

export default function SubjectsScreen() {
  const user = useAuth((s) => s.user)!;
  const navigation = useNavigation<NativeStackNavigationProp<StudentStackParams, 'Materias'>>();
  const [query, setQuery] = useState('');
  const [scanning, setScanning] = useState(false);

  const { data, loading, reload } = useAsync<HomeData>(async () => {
    const [subjects, courses] = await Promise.all([api.getEnrolledSubjects(user.id), api.getCourses()]);
    const course = courses.find((c) => c.studentIds.includes(user.id));
    if (!course) return { ...EMPTY, subjects };
    const [slots, activities, submissions, attempts, quizzes] = await Promise.all([
      api.getSchedule(course.id),
      api.getActivities(course.id),
      api.getSubmissions(),
      api.getQuizAttempts(user.id),
      Promise.all(subjects.map((s) => api.getQuizzes(s.id, course.id))).then((groups) => groups.flat()),
    ]);
    return { subjects, slots, activities, submissions: submissions.filter((s) => s.studentId === user.id), quizzes, attempts };
  }, EMPTY);

  // Al volver a esta pantalla (p. ej. tras entregar una actividad) se actualizan las entregas pendientes.
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const q = normalize(query);
  const visible = q ? data.subjects.filter((s) => normalize(s.name).includes(q)) : data.subjects;
  const hasSubjects = data.subjects.length > 0;

  // Las pestañas viven en el navegador padre.
  const goToTab = (name: string) => navigation.getParent<NavigationProp<ParamListBase>>()?.navigate(name);

  const onScan = async (payload: string) => {
    const { session, record } = await api.markAttendanceByQr(user.id, payload);
    const subject = data.subjects.find((s) => s.id === session.subjectId);
    return {
      message: '¡Asistencia registrada!',
      detail: `${subject?.name ?? 'Clase'} · ${formatDue(record.markedAt ?? session.startsAt)}`,
    };
  };

  return (
    <>
      <Screen swipeMenu="edge" header={<AppHeader />} title="Mis Materias">
        {hasSubjects && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar materia" />}
        {!loading && !hasSubjects && <Empty text="Aún no estás inscrito en ninguna materia." />}
        {hasSubjects && visible.length === 0 && <Empty text={`No encontramos materias para "${query.trim()}".`} />}
        {visible.length > 0 && (
          // La key reinicia el carrusel al cambiar el filtro, para que vuelva a la primera materia.
          <SubjectCarousel
            key={q}
            subjects={visible}
            onPressSubject={(s) => navigation.navigate('Materia', { subjectId: s.id, subjectName: s.name })}
          />
        )}

        {hasSubjects && (
          <>
            <Appear index={1}>
              <QuickActions
                actions={[
                  { key: 'qr', label: 'Escanear QR', icon: 'qr-code-outline', onPress: () => setScanning(true) },
                  { key: 'schedule', label: 'Horario', icon: 'calendar-outline', onPress: () => goToTab('Horario') },
                  { key: 'performance', label: 'Mi rendimiento', icon: 'stats-chart-outline', onPress: () => goToTab('Perfil') },
                  { key: 'news', label: 'Noticias', icon: 'newspaper-outline', onPress: () => goToTab('Noticias') },
                ]}
              />
            </Appear>
            <Appear index={2}>
              <TodayClasses slots={data.slots} subjects={data.subjects} />
            </Appear>
            <Appear index={3}>
              <UpcomingItems
                activities={data.activities}
                submissions={data.submissions}
                quizzes={data.quizzes}
                attempts={data.attempts}
                subjects={data.subjects}
                onOpenActivity={(activityId) => navigation.navigate('Entrega', { activityId })}
                onOpenSubject={(s) => navigation.navigate('Materia', { subjectId: s.id, subjectName: s.name })}
              />
            </Appear>
          </>
        )}
      </Screen>

      <QrScannerModal visible={scanning} onClose={() => setScanning(false)} onScan={onScan} title="Registrar asistencia" />
    </>
  );
}
