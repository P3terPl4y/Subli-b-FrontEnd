import { useState } from 'react';
import {
  ActivityIndicator, Image, Modal, Pressable, ScrollView, Text, TextInput, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
};

// Presets de patrones públicos, para probar sin escribir URL
const PRESETS = [
  { label: 'Patrón 1', url: 'https://picsum.photos/seed/pattern-a/512' },
  { label: 'Patrón 2', url: 'https://picsum.photos/seed/pattern-b/512' },
  { label: 'Patrón 3', url: 'https://picsum.photos/seed/pattern-c/512' },
  { label: 'Patrón 4', url: 'https://picsum.photos/seed/pattern-d/512' },
];

export default function CloudTextureModal({ visible, onClose, onSelect }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validarYCargar = async (candidate: string) => {
    const u = candidate.trim();
    if (!u) return;
    setLoading(true);
    setError('');
    try {
      // Image.prefetch valida que la URL cargue una imagen real
      const ok = await Promise.race([
        Image.prefetch(u),
        new Promise<boolean>((_, reject) =>
          setTimeout(() => reject(new Error('Timeout al cargar la imagen')), 10000)
        ),
      ]);
      if (!ok) throw new Error('No se pudo cargar la imagen');
      onSelect(u);
      setUrl('');
      onClose();
    } catch (e: any) {
      setError(e.message || 'URL inválida');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' }}>
        <View style={{
          backgroundColor: '#0b0b0c', borderTopLeftRadius: 20, borderTopRightRadius: 20,
          padding: 20, maxHeight: '85%', borderTopWidth: 1, borderColor: '#ffffff18',
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: '#fafafa', fontSize: 18, fontWeight: '700' }}>
              Imagen desde la nube
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color="#aaa9ad" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={{ color: '#aaa9ad', fontSize: 12, marginBottom: 8 }}>
              Pega la URL pública de la imagen (jpg, png o webp)
            </Text>
            <TextInput
              value={url}
              onChangeText={setUrl}
              placeholder="https://ejemplo.com/textura.png"
              placeholderTextColor="#63636a"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={{
                borderWidth: 1, borderColor: '#2f2f33', borderRadius: 10,
                padding: 12, color: '#fafafa', backgroundColor: '#141415',
                marginBottom: 12,
              }}
            />

            {error ? (
              <View style={{
                backgroundColor: '#c91d2b18', borderLeftWidth: 3, borderLeftColor: '#c91d2b',
                padding: 10, borderRadius: 6, marginBottom: 12,
              }}>
                <Text style={{ color: '#ff8a92', fontSize: 12 }}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => validarYCargar(url)}
              disabled={loading || !url.trim()}
              style={{
                backgroundColor: '#ffd500', padding: 14, borderRadius: 10,
                alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
                gap: 8, opacity: loading || !url.trim() ? 0.6 : 1,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#0b0b0c" />
              ) : (
                <>
                  <Ionicons name="cloud-download-outline" size={18} color="#0b0b0c" />
                  <Text style={{ color: '#0b0b0c', fontWeight: '700' }}>Cargar desde URL</Text>
                </>
              )}
            </Pressable>

            <View style={{ marginTop: 24 }}>
              <Text style={{ color: '#aaa9ad', fontSize: 12, marginBottom: 12 }}>
                O prueba con un patrón de ejemplo
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {PRESETS.map((p) => (
                  <Pressable
                    key={p.url}
                    onPress={() => validarYCargar(p.url)}
                    style={{
                      width: 90, alignItems: 'center', gap: 6,
                    }}
                  >
                    <Image
                      source={{ uri: p.url }}
                      style={{ width: 90, height: 90, borderRadius: 8, backgroundColor: '#1c1c1e' }}
                    />
                    <Text style={{ color: '#aaa9ad', fontSize: 11 }}>{p.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
