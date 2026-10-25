import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../../components/AppHeader';
import { Card, Chip, Empty, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { radius, shadow, spacing, useTheme } from '../../theme';
import { formatDue } from '../../utils/date';
import { StudentStackParams } from './SubjectActivitiesScreen';

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png'];

const formatSize = (bytes?: number) =>
  bytes == null ? '' : bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function SubmitActivityScreen({
  route, navigation,
}: NativeStackScreenProps<StudentStackParams, 'Entrega'>) {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [busy, setBusy] = useState(false);

  const { data, loading } = useAsync(async () => {
    const [activities, subjects, submissions] = await Promise.all([
      api.getActivities(), api.getSubjects(), api.getSubmissions(route.params.activityId),
    ]);
    const activity = activities.find((a) => a.id === route.params.activityId);
    return {
      activity,
      subject: subjects.find((s) => s.id === activity?.subjectId),
      submission: submissions.find((s) => s.studentId === user.id),
    };
  }, { activity: undefined, subject: undefined, submission: undefined } as {
    activity?: Awaited<ReturnType<typeof api.getActivities>>[number];
    subject?: Awaited<ReturnType<typeof api.getSubjects>>[number];
    submission?: Awaited<ReturnType<typeof api.getSubmissions>>[number];
  });

  const { activity, subject, submission } = data;

  const pick = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ACCEPTED, copyToCacheDirectory: true });
    if (res.canceled) return;
    const asset = res.assets[0];
    if (asset.size != null && asset.size > MAX_BYTES) {
      Alert.alert('Archivo muy pesado', 'El tamaño máximo permitido es 10 MB.');
      return;
    }
    setFile(asset);
  };

  const send = async () => {
    if (!file || !activity) return;
    setBusy(true);
    try {
      await api.submitActivity(activity.id, user.id, file.uri);
      Alert.alert('Entrega enviada', 'Tu actividad fue enviada correctamente.', [
        { text: 'Aceptar', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('No se pudo enviar', 'Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      header={<AppHeader onBack={navigation.goBack} />}
      title="Entregar Actividad"
      subtitle={subject?.name}
    >
      {loading && <ActivityIndicator color={c.primary} />}
      {!loading && !activity && <Empty text="No se encontró la actividad." />}

      {activity && (
        <>
          <Card style={styles.detail}>
            <Text style={[styles.activityTitle, { color: c.text }]}>{activity.title}</Text>
            {!!activity.description && (
              <Text style={{ color: c.textMuted, fontSize: 14, lineHeight: 20 }}>{activity.description}</Text>
            )}
            <View style={[styles.divider, { backgroundColor: c.border }]} />
            <View style={styles.metaRow}>
              <Ionicons name="time" size={16} color={c.primary} />
              <Text style={[styles.meta, { color: c.textMuted }]}>Fecha de entrega: {formatDue(activity.dueDate)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="ellipse-outline" size={16} color={c.primary} />
              <Text style={[styles.meta, { color: c.textMuted }]}>
                Puntaje máximo: {(activity.maxScore ?? 5).toFixed(1)} puntos
              </Text>
            </View>
          </Card>

          {submission ? (
            <Card>
              <Chip selected tone="success" label={submission.grade != null ? `Nota: ${submission.grade}` : 'Entregada'} />
              <Muted>Enviada el {formatDue(submission.submittedAt.slice(0, 10))}</Muted>
              {submission.feedback && <Muted>{submission.feedback}</Muted>}
            </Card>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Seleccionar archivo"
                onPress={pick}
                style={({ pressed }) => [styles.drop, { borderColor: c.primary, opacity: pressed ? 0.8 : 1 }]}
              >
                <View style={[styles.dropIcon, { backgroundColor: c.track }]}>
                  <Ionicons name={file ? 'document-text-outline' : 'cloud-upload-outline'} size={22} color={c.primary} />
                </View>
                {file ? (
                  <>
                    <Text numberOfLines={1} style={[styles.dropTitle, { color: c.text }]}>{file.name}</Text>
                    <Text style={[styles.dropHint, { color: c.textMuted }]}>
                      {formatSize(file.size)} · Toca para cambiar el archivo
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={[styles.dropTitle, { color: c.text }]}>Sube tu archivo aquí</Text>
                    <Text style={[styles.dropHint, { color: c.textMuted }]}>
                      Formatos soportados: PDF, JPG, PNG (máx. 10MB)
                    </Text>
                  </>
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={!file || busy}
                onPress={send}
                style={({ pressed }) => [
                  styles.send,
                  shadow,
                  { backgroundColor: c.brand, opacity: !file || busy || pressed ? 0.6 : 1 },
                ]}
              >
                {busy ? (
                  <ActivityIndicator color={c.primaryText} />
                ) : (
                  <Text style={[styles.sendText, { color: c.primaryText }]}>Enviar Actividad</Text>
                )}
              </Pressable>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  detail: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg },
  activityTitle: { fontSize: 18, fontWeight: '800' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.xs },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  meta: { fontSize: 13 },
  drop: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  dropIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  dropTitle: { fontSize: 15, fontWeight: '800', maxWidth: '100%' },
  dropHint: { fontSize: 11, textAlign: 'center' },
  send: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  sendText: { fontSize: 16, fontWeight: '800' },
});
