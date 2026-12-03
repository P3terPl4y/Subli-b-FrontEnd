import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  visible: boolean;
  onClose: () => void;
  onGaleria: () => void;
  onArchivos: () => void;
  onUrl: () => void;
};

export default function TextureSourceMenu({ visible, onClose, onGaleria, onArchivos, onUrl }: Props) {
  const opciones = [
    { icon: "images-outline" as const, label: "Galeria del dispositivo", sub: "Fotos y capturas", onPress: onGaleria },
    { icon: "folder-open-outline" as const, label: "Archivos / Google Drive", sub: "Documentos, Drive, Descargas", onPress: onArchivos },
    { icon: "link-outline" as const, label: "Desde una URL", sub: "Pega el enlace de la imagen", onPress: onUrl },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" }} onPress={onClose}>
        <Pressable style={{ backgroundColor: "#0b0b0c", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, borderTopWidth: 1, borderColor: "#ffffff18" }} onPress={(e) => e.stopPropagation()}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <Text style={{ color: "#fafafa", fontSize: 18, fontWeight: "700" }}>Anadir textura</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color="#aaa9ad" />
            </Pressable>
          </View>
          {opciones.map((op) => (
            <Pressable key={op.label} onPress={() => { onClose(); setTimeout(op.onPress, 150); }} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12, backgroundColor: pressed ? "#1c1c1e" : "transparent", marginBottom: 4 })}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#ffd50018", justifyContent: "center", alignItems: "center" }}>
                <Ionicons name={op.icon} size={20} color="#ffd500" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: "#fafafa", fontSize: 14, fontWeight: "600" }}>{op.label}</Text>
                <Text style={{ color: "#aaa9ad", fontSize: 12, marginTop: 2 }}>{op.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#63636a" />
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}