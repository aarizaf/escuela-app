import { Button, Card, H2, Muted, Screen } from '../components/ui';
import { useAuth } from '../store/auth';

const ROLE_LABEL = { student: 'Estudiante', teacher: 'Profesor', director: 'Directivo' } as const;

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  return (
    <Screen title="Perfil">
      <Card>
        <H2>{user.name}</H2>
        <Muted>{user.email}</Muted>
        <Muted>{ROLE_LABEL[user.role]}</Muted>
      </Card>
      <Button label="Cerrar sesión" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
