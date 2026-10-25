import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Chip, H2, Input, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';

export default function CoursesScreen() {
  const [name, setName] = useState('');
  const { data, reload } = useAsync(async () => ({
    courses: await api.getCourses(),
    students: (await api.getUsers()).filter((u) => u.role === 'student'),
  }), { courses: [], students: [] });

  const create = async () => {
    await api.createCourse(name.trim().toUpperCase());
    setName('');
    await reload();
  };

  const toggle = async (courseId: string, studentId: string) => {
    await api.enrollStudent(courseId, studentId);
    await reload();
  };

  return (
    <Screen title="Cursos">
      <Card>
        <Input label="Nuevo curso (ej. 10B)" value={name} onChangeText={setName} autoCapitalize="characters" />
        <Button label="Crear curso" onPress={create} disabled={!name.trim()} />
      </Card>
      {data.courses.map((c) => (
        <Card key={c.id}>
          <H2>Curso {c.name}</H2>
          <Muted>{c.studentIds.length} estudiante(s) · toca para matricular</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {data.students.map((s) => (
              <Chip key={s.id} label={s.name} selected={c.studentIds.includes(s.id)} onPress={() => toggle(c.id, s.id)} />
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
