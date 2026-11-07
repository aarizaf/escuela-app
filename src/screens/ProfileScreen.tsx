import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ComponentProps, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Button, Card, H2, Input, Screen } from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';
import { useAuth } from '../store/auth';
import { radius, spacing, useTheme } from '../theme';
import { AcademicSummary } from '../types';

const ROLE_LABEL = { student: 'Estudiante', teacher: 'Profesor', director: 'Directivo' } as const;
type IconName = ComponentProps<typeof Ionicons>['name'];

const PHONE_RE = /^\d{7,15}$/;
const EMPTY_SUMMARY: AcademicSummary = {
  periods: [1, 2, 3, 4].map((period) => ({ period: period as 1 | 2 | 3 | 4, average: null })),
  overall: null,
};

const MAX_SCORE = 5;

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  const c = useTheme();
  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: c.track }]}>
        <Ionicons name={icon} size={18} color={c.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.textMuted, fontSize: 12 }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>{value || 'No registrado'}</Text>
      </View>
    </View>
  );
}

function PeriodRow({ period, average }: { period: number; average: number | null }) {
  const c = useTheme();
  const tone = average == null ? c.textMuted : average >= 4 ? c.success : average >= 3 ? c.warning : c.danger;
  return (
    <View style={styles.periodRow}>
      <Text style={[styles.periodLabel, { color: c.text }]}>Periodo {period}</Text>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: MAX_SCORE, now: average ?? 0 }}
        style={[styles.track, { backgroundColor: c.track }]}
      >
        <View style={{ width: `${((average ?? 0) / MAX_SCORE) * 100}%`, height: '100%', backgroundColor: tone, borderRadius: 4 }} />
      </View>
      <Text style={[styles.periodValue, { color: tone }]}>{average == null ? '—' : average.toFixed(1)}</Text>
    </View>
  );
}

function SheetOption({ icon, label, onPress, danger }: { icon: IconName; label: string; onPress: () => void; danger?: boolean }) {
  const c = useTheme();
  const color = danger ? c.danger : c.text;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.sheetOption}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={{ color, fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const c = useTheme();
  const { user, signOut, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [sheet, setSheet] = useState(false);

  const isStudent = user?.role === 'student';
  const { data } = useAsync(async () => {
    if (!user || user.role !== 'student') return { summary: EMPTY_SUMMARY, course: undefined as string | undefined };
    const [summary, courses] = await Promise.all([api.getAcademicSummary(user.id), api.getCourses()]);
    return { summary, course: courses.find((x) => x.studentIds.includes(user.id))?.name };
  }, { summary: EMPTY_SUMMARY, course: undefined as string | undefined });

  if (!user) return null;

  const nameError = editing && !name.trim() ? 'Ingresa tu nombre' : '';
  const phoneError = editing && phone && !PHONE_RE.test(phone) ? 'Solo números, entre 7 y 15 dígitos' : '';

  const startEdit = () => {
    setName(user.name);
    setPhone(user.phone ?? '');
    setEditing(true);
  };

  const save = async () => {
    if (!name.trim() || (phone && !PHONE_RE.test(phone))) return;
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() || undefined });
      setEditing(false);
    } catch {
      Alert.alert('No se pudo guardar', 'Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const setPhoto = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    try {
      await updateProfile({ avatarUri: result.assets[0].uri });
    } catch {
      Alert.alert('No se pudo actualizar la foto', 'Inténtalo de nuevo.');
    }
  };

  const options = { mediaTypes: ['images'] as ImagePicker.MediaType[], allowsEditing: true, aspect: [1, 1] as [number, number], quality: 0.7 };

  const fromGallery = async () => {
    setSheet(false);
    await setPhoto(await ImagePicker.launchImageLibraryAsync(options));
  };

  const fromCamera = async () => {
    setSheet(false);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permiso requerido', 'Activa el acceso a la cámara en los ajustes del dispositivo.');
      return;
    }
    await setPhoto(await ImagePicker.launchCameraAsync(options));
  };

  const removePhoto = async () => {
    setSheet(false);
    await updateProfile({ avatarUri: undefined }).catch(() => Alert.alert('No se pudo quitar la foto'));
  };

  const { summary, course } = data;

  return (
    <Screen title="Mi Perfil">
      {/* Cabecera: foto, nombre y rol */}
      <View style={styles.hero}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cambiar foto de perfil"
          onPress={() => setSheet(true)}
          style={styles.avatarWrap}
        >
          <Avatar name={user.name} uri={user.avatarUri} size={104} />
          <View style={[styles.camera, { backgroundColor: c.primary, borderColor: c.background }]}>
            <Ionicons name="camera" size={16} color={c.primaryText} />
          </View>
        </Pressable>
        <Text style={[styles.name, { color: c.text }]}>{user.name}</Text>
        <View style={[styles.badge, { backgroundColor: c.track }]}>
          <Text style={{ color: c.primary, fontWeight: '700', fontSize: 12 }}>
            {ROLE_LABEL[user.role]}{isStudent && course ? ` · ${course}` : ''}
          </Text>
        </View>
      </View>

      {/* Datos personales */}
      <Card>
        <View style={styles.cardHead}>
          <H2>Información personal</H2>
          {!editing && (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={startEdit} style={styles.editBtn}>
              <Ionicons name="create-outline" size={18} color={c.primary} />
              <Text style={{ color: c.primary, fontWeight: '700' }}>Editar</Text>
            </Pressable>
          )}
        </View>

        {editing ? (
          <View style={{ marginTop: spacing.sm }}>
            <Input label="Nombre completo" value={name} onChangeText={setName} autoCapitalize="words" />
            {!!nameError && <Text style={[styles.error, { color: c.danger }]}>{nameError}</Text>}
            <Input label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="3001234567" />
            {!!phoneError && <Text style={[styles.error, { color: c.danger }]}>{phoneError}</Text>}
            <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: spacing.md }}>
              El correo institucional no se puede modificar.
            </Text>
            <View style={{ gap: spacing.sm }}>
              <Button label="Guardar cambios" onPress={save} loading={saving} disabled={!!nameError || !!phoneError} />
              <Button label="Cancelar" variant="secondary" onPress={() => setEditing(false)} disabled={saving} />
            </View>
          </View>
        ) : (
          <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
            <InfoRow icon="mail-outline" label="Correo institucional" value={user.email} />
            <InfoRow icon="call-outline" label="Teléfono" value={user.phone} />
            {isStudent && <InfoRow icon="school-outline" label="Curso" value={course} />}
            <InfoRow icon="id-card-outline" label={isStudent ? 'Código estudiantil' : 'Código'} value={user.code} />
          </View>
        )}
      </Card>

      {/* Rendimiento: solo estudiantes */}
      {isStudent && (
        <Card>
          <H2>Rendimiento académico</H2>
          <View style={[styles.overall, { backgroundColor: c.track }]}>
            <View>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>Promedio general</Text>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>Escala de 0 a {MAX_SCORE}</Text>
            </View>
            <Text style={[styles.overallValue, { color: c.brand }]}>
              {summary.overall == null ? '—' : summary.overall.toFixed(1)}
            </Text>
          </View>
          <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
            {summary.periods.map((p) => (
              <PeriodRow key={p.period} period={p.period} average={p.average} />
            ))}
          </View>
        </Card>
      )}

      <Button label="Cerrar sesión" variant="secondary" onPress={signOut} />

      {/* Opciones de foto */}
      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={styles.backdrop} onPress={() => setSheet(false)} accessibilityLabel="Cerrar" />
        <View style={[styles.sheet, { backgroundColor: c.surface }]}>
          <View style={[styles.grabber, { backgroundColor: c.border }]} />
          <Text style={[styles.sheetTitle, { color: c.text }]}>Foto de perfil</Text>
          <SheetOption icon="camera-outline" label="Tomar foto" onPress={fromCamera} />
          <SheetOption icon="images-outline" label="Elegir de la galería" onPress={fromGallery} />
          {!!user.avatarUri && <SheetOption icon="trash-outline" label="Quitar foto" onPress={removePhoto} danger />}
          <Button label="Cancelar" variant="secondary" onPress={() => setSheet(false)} />
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  avatarWrap: { position: 'relative' },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  badge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 12, marginTop: -spacing.sm, marginBottom: spacing.sm },
  overall: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  overallValue: { fontSize: 36, fontWeight: '800' },
  periodRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  periodLabel: { width: 76, fontSize: 14, fontWeight: '600' },
  track: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  periodValue: { width: 34, textAlign: 'right', fontSize: 15, fontWeight: '800' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.xs,
  },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: spacing.sm },
  sheetTitle: { fontSize: 18, fontWeight: '800', marginBottom: spacing.sm },
  sheetOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
});
