import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, ComponentRef, forwardRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';

// El login es de marca: usa colores fijos, no cambia con el modo oscuro.
const GREEN = '#2E7D32';
const GREEN_DARK = '#1B5E20';
const GREEN_DEEP = '#14501A';
const DANGER = '#B00020';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type IconName = ComponentProps<typeof Ionicons>['name'];
type TextInputHandle = ComponentRef<typeof TextInput>;
type FieldProps = TextInputProps & { icon: IconName; label: string; secure?: boolean; error?: string };

/** Campo minimalista: fondo claro, borde fino que se resalta en verde al enfocar y en rojo si hay error. */
const Field = forwardRef<TextInputHandle, FieldProps>(function Field({ icon, label, secure, error, ...props }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View>
      <View style={[styles.field, focused && styles.fieldFocused, !!error && styles.fieldError]}>
        <Ionicons name={icon} size={20} color={error ? DANGER : focused ? GREEN : '#7A7A7A'} />
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor="#8A8A8A"
          selectionColor={GREEN}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
          {...props}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color="#7A7A7A" />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.fieldErrorText}>{error}</Text>}
    </View>
  );
});

function Check({ checked, label, onPress }: { checked: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      hitSlop={8}
      onPress={onPress}
      style={styles.checkRow}
    >
      <View style={[styles.checkBox, checked && { backgroundColor: GREEN, borderColor: GREEN }]}>
        {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
      <Text style={styles.small}>{label}</Text>
    </Pressable>
  );
}

function PrimaryButton({ label, onPress, busy }: { label: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: pressed || busy ? 0.7 : 1 }]}
    >
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  );
}

export default function LoginScreen() {
  const signIn = useAuth((s) => s.signIn);
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<TextInputHandle>(null);

  const emailError = !touched
    ? ''
    : !email.trim()
      ? 'Ingresa tu usuario'
      : !EMAIL_RE.test(email.trim())
        ? 'Correo no válido'
        : '';
  const passwordError = mode === 'login' && touched && !password ? 'Ingresa tu contraseña' : '';

  const goTo = (next: 'login' | 'forgot') => {
    setMode(next);
    setError('');
    setTouched(false);
    setSent(false);
  };

  const submit = async () => {
    setTouched(true);
    setError('');
    if (!EMAIL_RE.test(email.trim()) || !password) return;
    setBusy(true);
    try {
      await signIn(email, password, remember); // el rol lo devuelve el backend: no se elige en la UI
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión');
    } finally {
      setBusy(false);
    }
  };

  const sendReset = async () => {
    setTouched(true);
    setError('');
    if (!EMAIL_RE.test(email.trim())) return;
    setBusy(true);
    try {
      await api.requestPasswordReset(email.trim().toLowerCase());
      setSent(true);
    } catch {
      setError('No se pudo enviar el enlace. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* Fondo: foto del instituto teñida de verde arriba y franja diagonal oscura abajo */}
      <Image source={require('../../../assets/images/login.jpeg')} style={styles.photo} resizeMode="cover" />
      <View pointerEvents="none" style={styles.tint} />
      <View pointerEvents="none" style={styles.diagonal} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={[styles.title, mode === 'login' && { marginBottom: 8 }]}>
              {mode === 'login' ? '¡Bienvenido!' : 'Recuperar acceso'}
            </Text>
            {mode === 'login' && <Text style={styles.subtitle}>Nos alegra saber que volviste</Text>}
            

            <View style={styles.card}>
              <Image
                source={require('../../../assets/images/logo.png')}
                accessibilityLabel="Escudo del Instituto Alexander von Humboldt"
                style={styles.logo}
                resizeMode="contain"
              />

              {mode === 'login' ? (
                <>
                  <Field
                    icon="person-outline"
                    label="Usuario"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    keyboardType="email-address"
                    returnKeyType="next"
                    value={email}
                    onChangeText={setEmail}
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    error={emailError}
                  />
                  <Field
                    ref={passwordRef}
                    icon="lock-closed-outline"
                    label="Contraseña"
                    secure
                    autoComplete="password"
                    returnKeyType="go"
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={submit}
                    error={passwordError}
                  />

                  <View style={styles.row}>
                    <Check checked={remember} label="Recordarme" onPress={() => setRemember((r) => !r)} />
                    <Pressable accessibilityRole="link" hitSlop={8} onPress={() => goTo('forgot')}>
                      <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
                    </Pressable>
                  </View>

                  {!!error && <Text style={styles.error}>{error}</Text>}

                  <PrimaryButton label="Entrar" onPress={submit} busy={busy} />
                </>
              ) : sent ? (
                <>
                  <Ionicons name="mail-open-outline" size={40} color={GREEN} style={{ alignSelf: 'center' }} />
                  <Text style={styles.message}>
                    Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña. Revisa también
                    la carpeta de spam.
                  </Text>
                  <PrimaryButton label="Volver" onPress={() => goTo('login')} />
                </>
              ) : (
                <>
                  <Text style={styles.message}>
                    Ingresa el correo de tu cuenta institucional y te enviaremos un enlace para crear una nueva
                    contraseña.
                  </Text>
                  <Field
                    icon="mail-outline"
                    label="Correo institucional"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    keyboardType="email-address"
                    returnKeyType="send"
                    value={email}
                    onChangeText={setEmail}
                    onSubmitEditing={sendReset}
                    error={emailError}
                  />
                  {!!error && <Text style={styles.error}>{error}</Text>}
                  <PrimaryButton label="Enviar enlace" onPress={sendReset} busy={busy} />
                  <Pressable
                    accessibilityRole="link"
                    hitSlop={8}
                    onPress={() => goTo('login')}
                    style={{ alignSelf: 'center' }}
                  >
                    <Text style={styles.link}>Volver a iniciar sesión</Text>
                  </Pressable>
                </>
              )}
            </View>

            {mode === 'login' && (
              <Text style={styles.help}>¿Problemas para ingresar? Comunícate con la secretaría del instituto.</Text>
            )}
            <Text style={styles.footer}>¡De camino a la excelencia!</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: GREEN, overflow: 'hidden' },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, height: '55%' },
  tint: { position: 'absolute', top: 0, left: 0, right: 0, height: '55%', backgroundColor: 'rgba(46,125,50,0.78)' },
  diagonal: {
    position: 'absolute',
    width: '160%',
    height: '60%',
    left: '-30%',
    top: '78%',
    backgroundColor: GREEN_DARK,
    transform: [{ rotate: '-12deg' }],
  },
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 56, paddingBottom: 24 },
  title: { color: '#fff', fontSize: 36, fontWeight: '800', textAlign: 'center', marginBottom: 56 },
  subtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '400', textAlign: 'center', marginBottom: 40 },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#E6E6E6',
    borderRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  logo: { width: 76, height: 96, alignSelf: 'center', marginBottom: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    borderRadius: 26,
    paddingHorizontal: 18,
    backgroundColor: '#F4F4F4',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  fieldFocused: { backgroundColor: '#FFFFFF', borderColor: GREEN },
  fieldError: { backgroundColor: '#FFFFFF', borderColor: DANGER },
  fieldErrorText: { color: DANGER, fontSize: 12, marginTop: 4, marginLeft: 18 },
  input: { flex: 1, height: '100%', fontSize: 16, fontWeight: '600', color: '#222' },
  error: { color: DANGER, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: -4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9A9A9A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { fontSize: 13, color: '#444' },
  link: { fontSize: 13, fontWeight: '700', color: GREEN_DARK },
  message: { fontSize: 14, color: '#444', textAlign: 'center', lineHeight: 20 },
  button: {
    alignSelf: 'center',
    minWidth: 150,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 32,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN_DEEP,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  help: { color: 'rgba(255,255,255,0.85)', fontSize: 12, textAlign: 'center', marginTop: 24, paddingHorizontal: 16 },
  footer: { color: '#3E8E45', fontSize: 14, textAlign: 'center', marginTop: 'auto', paddingTop: 32 },
});
