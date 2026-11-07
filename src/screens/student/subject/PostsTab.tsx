import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Empty, H2, Muted } from '../../../components/ui';
import { radius, spacing, useTheme } from '../../../theme';
import { Attachment, SubjectPost } from '../../../types';
import { formatDue } from '../../../utils/date';

type IconName = ComponentProps<typeof Ionicons>['name'];
const KIND_ICON: Record<Attachment['kind'], IconName> = {
  pdf: 'document-text-outline',
  doc: 'document-outline',
  image: 'image-outline',
  other: 'attach-outline',
};

function AttachmentRow({ file }: { file: Attachment }) {
  const c = useTheme();
  const open = () =>
    Linking.openURL(file.url).catch(() => Alert.alert('No se pudo abrir el archivo', file.name));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${file.name}`}
      onPress={open}
      style={[styles.file, { backgroundColor: c.track }]}
    >
      <Ionicons name={KIND_ICON[file.kind]} size={20} color={c.primary} />
      <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontWeight: '600', fontSize: 13 }}>{file.name}</Text>
      <Ionicons name="download-outline" size={18} color={c.textMuted} />
    </Pressable>
  );
}

/** Guías y noticias que los docentes publican en la materia. */
export function PostsTab({ posts }: { posts: SubjectPost[] }) {
  const c = useTheme();
  if (!posts.length) return <Empty text="Aún no hay noticias ni guías en esta materia." />;
  return (
    <>
      {posts.map((p) => (
        <Card key={p.id}>
          <H2>{p.title}</H2>
          <Muted>{p.authorName} · {formatDue(p.publishedAt.slice(0, 10))}</Muted>
          <Text style={[styles.body, { color: c.text }]}>{p.body}</Text>
          {p.attachments.length > 0 && (
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              {p.attachments.map((f) => <AttachmentRow key={f.id} file={f} />)}
            </View>
          )}
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 14, lineHeight: 20, marginTop: spacing.xs },
  file: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
});
