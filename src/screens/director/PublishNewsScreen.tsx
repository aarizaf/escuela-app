import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Input, Screen } from '../../components/ui';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';

export default function PublishNewsScreen() {
  const user = useAuth((s) => s.user)!;
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const publish = async () => {
    await api.createNews(title, body, user.id);
    setTitle(''); setBody('');
    Alert.alert('Comunicado publicado');
  };

  return (
    <Screen title="Nuevo comunicado">
      <Card>
        <Input label="Título" value={title} onChangeText={setTitle} />
        <Input label="Mensaje" value={body} onChangeText={setBody} multiline numberOfLines={5} />
        <Button label="Publicar para toda la comunidad" onPress={publish} disabled={!title || !body} />
      </Card>
    </Screen>
  );
}
