import { Card, Empty, H2, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useTheme } from '../../theme';
import { Text } from 'react-native';

export default function NewsScreen() {
  const c = useTheme();
  const { data } = useAsync(() => api.getNews(), []);
  return (
    <Screen title="Noticias">
      {data.length === 0 && <Empty text="No hay noticias todavía." />}
      {data.map((n) => (
        <Card key={n.id}>
          <Muted>{n.publishedAt}</Muted>
          <H2>{n.title}</H2>
          <Text style={{ color: c.text, lineHeight: 21 }}>{n.body}</Text>
        </Card>
      ))}
    </Screen>
  );
}
