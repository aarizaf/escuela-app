import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Appear } from '../../components/Appear';
import { AppHeader } from '../../components/AppHeader';
import { SearchBar } from '../../components/SearchBar';
import { SubjectCard } from '../../components/SubjectCard';
import { Empty, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { EnrolledSubject } from '../../types';
import { StudentStackParams } from './SubjectScreen';

/** Minúsculas y sin tildes: "Matemáticas" coincide con "matematicas". */
const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export default function SubjectsScreen() {
  const user = useAuth((s) => s.user)!;
  const navigation = useNavigation<NativeStackNavigationProp<StudentStackParams, 'Materias'>>();
  const { data, loading } = useAsync<EnrolledSubject[]>(() => api.getEnrolledSubjects(user.id), []);
  const [query, setQuery] = useState('');

  const q = normalize(query);
  const visible = q ? data.filter((s) => normalize(s.name).includes(q)) : data;

  return (
    <Screen swipeMenu header={<AppHeader />} title="Mis Materias" subtitle="Asignaturas inscritas">
      {data.length > 0 && <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar materia" />}
      {!loading && data.length === 0 && <Empty text="Aún no estás inscrito en ninguna materia." />}
      {data.length > 0 && visible.length === 0 && <Empty text={`No encontramos materias para "${query.trim()}".`} />}
      {visible.map((s, i) => (
        <Appear key={s.id} index={i}>
          <SubjectCard
            subject={s}
            onPress={() => navigation.navigate('Materia', { subjectId: s.id, subjectName: s.name })}
          />
        </Appear>
      ))}
    </Screen>
  );
}
