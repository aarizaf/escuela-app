import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Button, Card, Chip, Input, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';

export default function PublishActivityScreen() {
  const user = useAuth((s) => s.user)!;
  const { data } = useAsync(async () => ({
    courses: await api.getCourses(),
    subjects: await api.getSubjects(),
  }), { courses: [], subjects: [] });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(''); // YYYY-MM-DD
  const [courseId, setCourseId] = useState('');
  const [subjectId, setSubjectId] = useState('');

  const valid = title && dueDate && courseId && subjectId && /^\d{4}-\d{2}-\d{2}$/.test(dueDate);

  const publish = async () => {
    await api.createActivity({ title, description, dueDate, courseId, subjectId, teacherId: user.id });
    setTitle(''); setDescription(''); setDueDate('');
    Alert.alert('Actividad publicada');
  };

  return (
    <Screen title="Publicar actividad">
      <Card>
        <Input label="Título" value={title} onChangeText={setTitle} />
        <Input label="Descripción" value={description} onChangeText={setDescription} multiline />
        <Input label="Fecha de entrega (AAAA-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-11-15" />
        <Muted>Curso</Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {data.courses.map((c) => (
            <Chip key={c.id} label={c.name} selected={courseId === c.id} onPress={() => setCourseId(c.id)} />
          ))}
        </View>
        <Muted>Asignatura</Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
          {data.subjects.map((s) => (
            <Chip key={s.id} label={s.name} selected={subjectId === s.id} onPress={() => setSubjectId(s.id)} />
          ))}
        </View>
        <Button label="Publicar" onPress={publish} disabled={!valid} />
      </Card>
    </Screen>
  );
}
