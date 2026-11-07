import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text } from 'react-native';
import { Appear } from '../../../components/Appear';
import { ItemCard, StatusPill } from '../../../components/ItemCard';
import { Empty } from '../../../components/ui';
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

const NEW_WINDOW_MS = 3 * 24 * 3_600_000; // una publicación es "Nueva" durante 3 días

function AttachmentRow({ file }: { file: Attachment }) {
  const c = useTheme();
  const open = () =>
    Linking.openURL(file.url).catch(() => Alert.alert('No se pudo abrir el archivo', file.name));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${file.name}`}
      onPress={open}
      style={({ pressed }) => [styles.file, { backgroundColor: c.track, opacity: pressed ? 0.8 : 1 }]}
    >
      <Ionicons name={KIND_ICON[file.kind]} size={20} color={c.primary} />
      <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontWeight: '600', fontSize: 13 }}>{file.name}</Text>
      <Ionicons name="download-outline" size={18} color={c.primary} />
    </Pressable>
  );
}

/** Guías y noticias que los docentes publican en la materia. */
export function PostsTab({ posts }: { posts: SubjectPost[] }) {
  const c = useTheme();
  const [now] = useState(() => Date.now());
  if (!posts.length) return <Empty text="Aún no hay noticias ni guías en esta materia." />;
  return (
    <>
      {posts.map((p, i) => {
        const isNew = now - new Date(p.publishedAt).getTime() < NEW_WINDOW_MS;
        const hasFiles = p.attachments.length > 0;
        return (
          <Appear key={p.id} index={i}>
            <ItemCard
              icon={hasFiles ? 'document-attach' : 'megaphone'}
              tone="primary"
              title={p.title}
              subtitle={`${p.authorName} · ${formatDue(p.publishedAt.slice(0, 10))}`}
              status={isNew ? <StatusPill tone="warning" icon="sparkles" label="Nueva" /> : undefined}
            >
              <Text style={{ color: c.text, fontSize: 14, lineHeight: 20 }}>{p.body}</Text>
              {p.attachments.map((f) => <AttachmentRow key={f.id} file={f} />)}
            </ItemCard>
          </Appear>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  file: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
});
