import { useState } from 'react';
import { Text } from 'react-native';
import { Button, Card, Input, Muted, Screen } from '../../components/ui';
import { useAuth } from '../../store/auth';
import { useTheme } from '../../theme';

export default function LoginScreen() {
  const c = useTheme();
  const signIn = useAuth((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await signIn(email, password); // el rol lo devuelve el backend: no se elige en la UI
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Bienvenido">
      <Muted>Ingresa con tu cuenta institucional. Tu rol se detecta automáticamente.</Muted>
      <Card>
        <Input label="Correo" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Input label="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />
        {!!error && <Text style={{ color: c.danger, marginBottom: 12 }}>{error}</Text>}
        <Button label="Iniciar sesión" onPress={submit} loading={busy} disabled={!email || !password} />
      </Card>
      <Muted>Demo: estudiante@, profesor@ o directivo@colegio.edu — contraseña 1234</Muted>
    </Screen>
  );
}
