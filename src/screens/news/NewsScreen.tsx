import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Appear } from '../../components/Appear';
import { AppHeader } from '../../components/AppHeader';
import { Button, Card, Empty, H2, Input, Muted, Screen } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { useLinkPreview } from '../../hooks/useLinkPreview';
import { api } from '../../services/api';
import { useAuth } from '../../store/auth';
import { spacing, useTheme } from '../../theme';
import { NewsItem } from '../../types';
import { formatDue } from '../../utils/date';
import { fetchLinkPreview } from '../../utils/linkPreview';
import { hostOf, isWebUrl } from '../../utils/url';

const openNews = (item: NewsItem) =>
  isWebUrl(item.url)
    ? WebBrowser.openBrowserAsync(item.url).catch(() => Alert.alert('No se pudo abrir la noticia'))
    : Alert.alert('Enlace no válido');

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Imagen de portada tomada del enlace: reserva el espacio mientras carga y se oculta si no hay imagen. */
function Cover({ uri, loading }: { uri?: string; loading: boolean }) {
  const c = useTheme();
  const [failed, setFailed] = useState(false);
  if (uri && !failed) {
    return <Image source={{ uri }} style={styles.cover} resizeMode="cover" onError={() => setFailed(true)} />;
  }
  if (!loading) return null;
  return (
    <View style={[styles.cover, styles.coverPlaceholder, { backgroundColor: c.track }]}>
      <ActivityIndicator color={c.primary} />
    </View>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const c = useTheme();
  const preview = useLinkPreview(item.imageUrl ? undefined : item.url);
  const image = item.imageUrl ?? preview?.image;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${item.title}. Abrir noticia en la web`}
      onPress={() => openNews(item)}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Card style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
        <Cover uri={image} loading={!item.imageUrl && !preview} />
        <View style={styles.cardBody}>
          <Muted>{formatDue(item.publishedAt)}</Muted>
          <H2>{clip(item.title, 110)}</H2>
          <Text numberOfLines={3} style={{ color: c.text, lineHeight: 20 }}>{item.body}</Text>
          <View style={styles.source}>
            <Ionicons name="globe-outline" size={16} color={c.primary} />
            <Text numberOfLines={1} style={{ flex: 1, color: c.primary, fontSize: 13, fontWeight: '700' }}>
              {hostOf(item.url)}
            </Text>
            <Text style={{ color: c.primary, fontSize: 13, fontWeight: '800' }}>Leer más</Text>
            <Ionicons name="open-outline" size={16} color={c.primary} />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

function PublishModal({ visible, onClose, onPublished }: { visible: boolean; onClose: () => void; onPublished: () => void }) {
  const c = useTheme();
  const user = useAuth((s) => s.user)!;
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [image, setImage] = useState<string>();

  const urlError = touched && !isWebUrl(url) ? 'Ingresa un enlace válido (https://...)' : '';
  const reset = () => { setTitle(''); setBody(''); setUrl(''); setTouched(false); setImage(undefined); };

  // Al salir del campo del enlace se leen sus metadatos para autocompletar el título, el resumen y la imagen.
  const loadPreview = async () => {
    const link = url.trim();
    if (!isWebUrl(link)) return;
    setLoadingPreview(true);
    try {
      const p = await fetchLinkPreview(link);
      setImage(p.image);
      if (p.title) setTitle((t) => t || clip(p.title!.split('\n')[0]!, 110));
      if (p.description) setBody((b) => b || clip(p.description!, 220));
    } finally {
      setLoadingPreview(false);
    }
  };

  const publish = async () => {
    setTouched(true);
    if (!title.trim() || !body.trim() || !isWebUrl(url)) return;
    setBusy(true);
    try {
      await api.createNews({ title: title.trim(), body: body.trim(), url: url.trim() }, user.id);
      reset();
      onPublished();
    } catch (e) {
      Alert.alert('No se pudo publicar', e instanceof Error ? e.message : 'Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHead}>
              <Text style={[styles.modalTitle, { color: c.text }]}>Publicar noticia</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" hitSlop={8} onPress={onClose}>
                <Ionicons name="close" size={28} color={c.text} />
              </Pressable>
            </View>
            <Muted>Pega el enlace: el título, el resumen y la imagen se completan solos. La noticia la verán todos los roles.</Muted>

            <Card>
              <Input
                label="Enlace de la noticia"
                value={url}
                onChangeText={setUrl}
                onBlur={loadPreview}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                placeholder="https://..."
              />
              {!!urlError && <Text style={[styles.error, { color: c.danger }]}>{urlError}</Text>}
              {loadingPreview && <ActivityIndicator color={c.primary} style={{ marginBottom: spacing.md }} />}
              {!!image && <Image source={{ uri: image }} style={styles.formCover} resizeMode="cover" />}
              <Input label="Título" value={title} onChangeText={setTitle} />
              <Input label="Resumen" value={body} onChangeText={setBody} multiline numberOfLines={4} />
              <Button
                label="Publicar para toda la comunidad"
                onPress={publish}
                loading={busy}
                disabled={!title.trim() || !body.trim() || !url.trim()}
              />
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

/** Noticias de la web del instituto: las ven todos los roles y solo el director publica. */
export default function NewsScreen() {
  const role = useAuth((s) => s.user?.role);
  const { data, loading, reload } = useAsync<NewsItem[]>(() => api.getNews(), []);
  const [publishing, setPublishing] = useState(false);

  return (
    <>
      <Screen swipeMenu header={<AppHeader />} title="Noticias" subtitle="Novedades del instituto">
        {role === 'director' && (
          <Button label="Publicar noticia" onPress={() => setPublishing(true)} />
        )}
        {!loading && data.length === 0 && <Empty text="No hay noticias todavía." />}
        {data.map((n, i) => (
          <Appear key={n.id} index={i}>
            <NewsCard item={n} />
          </Appear>
        ))}
      </Screen>

      {role === 'director' && (
        <PublishModal
          visible={publishing}
          onClose={() => setPublishing(false)}
          onPublished={() => {
            setPublishing(false);
            reload();
            Alert.alert('Noticia publicada');
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 16 / 9 },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  formCover: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, marginBottom: spacing.md },
  cardBody: { padding: spacing.md, gap: spacing.xs },
  source: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  error: { fontSize: 12, marginTop: -spacing.sm, marginBottom: spacing.sm },
});
