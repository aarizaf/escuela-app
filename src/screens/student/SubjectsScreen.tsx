import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { SubjectCard } from '../../components/SubjectCard';
import { Empty, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { EnrolledSubject } from '../../types';
import { StudentStackParams } from './SubjectActivitiesScreen';

export default function SubjectsScreen() {
  const user = useAuth((s) => s.user)!;
  const navigation = useNavigation<NativeStackNavigationProp<StudentStackParams, 'Materias'>>();
  const { data } = useAsync<EnrolledSubject[]>(() => api.getEnrolledSubjects(user.id), []);

  return (
    <Screen header={<AppHeader />} title="Mis Materias" subtitle="Asignaturas inscritas">
      {data.length === 0 && <Empty text="Aún no estás inscrito en ninguna materia." />}
      {data.map((s) => (
        <SubjectCard
          key={s.id}
          subject={s}
          onPress={() => navigation.navigate('Actividades', { subjectId: s.id, subjectName: s.name })}
        />
      ))}
    </Screen>
  );
}
