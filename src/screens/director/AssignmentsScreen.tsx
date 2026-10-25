import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Button, Card, Chip, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';

/** Vincula Profesor + Asignatura + Curso (ej. Carlos Ruiz · Matemáticas · 9A). */
export default function AssignmentsScreen() {
  const { data } = useAsync(async () => ({
    teachers: (await api.getUsers()).filter((u) => u.role === 'teacher'),
    subjects: await api.getSubjects(),
    courses: await api.getCourses(),
  }), { teachers: [], subjects: [], courses: [] });

  const [teacherId, setTeacherId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [saved, setSaved] = useState<string[]>([]);

  const assign = () => {
    // TODO: api.createTeachingAssignment(...) cuando exista el backend
    const label = [data.teachers, data.subjects, data.courses]
      .map((list, i) => list.find((x) => x.id === [teacherId, subjectId, courseId][i])?.name)
      .join(' · ');
    setSaved((s) => [label, ...s]);
    Alert.alert('Asignación creada', label);
  };

  const group = (title: string, items: { id: string; name: string }[], value: string, set: (v: string) => void) => (
    <View>
      <Muted>{title}</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {items.map((i) => <Chip key={i.id} label={i.name} selected={value === i.id} onPress={() => set(i.id)} />)}
      </View>
    </View>
  );

  return (
    <Screen title="Asignar docentes">
      <Card>
        {group('Profesor', data.teachers, teacherId, setTeacherId)}
        {group('Asignatura', data.subjects, subjectId, setSubjectId)}
        {group('Grado / Curso', data.courses, courseId, setCourseId)}
        <View style={{ height: 12 }} />
        <Button label="Asignar" onPress={assign} disabled={!teacherId || !subjectId || !courseId} />
      </Card>
      {saved.map((s, i) => <Card key={i}><H2>{s}</H2></Card>)}
    </Screen>
  );
}
