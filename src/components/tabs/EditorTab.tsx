import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import ModelViewer from "../ModelViewer";
import CloudTextureModal from "../CloudTextureModal";
import TextureSourceMenu from "../TextureSourceMenu";
import * as DocumentPicker from "expo-document-picker";
import { useGuardedCart } from "../../hooks/useGuardedCart";
import { useTheme } from "../../context/ThemeContext";
import { useSelectedProduct } from "../../context/SelectedProductContext";
import { useTabNavigation } from "../../context/TabNavigationContext";
import { TEMPLATES, TEMPLATE_LABELS, TemplateCategory } from "../../lib/templates";
import { buildCartItemJSON } from "../../lib/cartItem";
import { CUSTOMIZATION_DEFAULT, COLOR_SWATCHES, Customization } from "../../lib/customization";
import { COLORES, styles } from "../../styles/editor3d.styles";

const CATEGORIAS: TemplateCategory[] = ["pullover", "gorra", "vaso", "pantalon", "short"];

type Tab = "diseno" | "ajustar" | "resumen";

export default function EditorTab() {
  const { colors } = useTheme();
  const { tryAdd } = useGuardedCart();
  const { selected: producto } = useSelectedProduct();
  const { goToTab } = useTabNavigation();

  const [categoria, setCategoria] = useState<TemplateCategory>(producto?.template ?? "pullover");
  const [customization, setCustomization] = useState<Customization>({
    ...CUSTOMIZATION_DEFAULT,
    color: producto?.color ?? null,
    textureUri: producto?.texture ?? null,
  });
  const [zoom, setZoom] = useState(1);
  const [cloudVisible, setCloudVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("diseno");
  const [confirmado, setConfirmado] = useState(false);

  useEffect(() => {
    if (producto?.template) setCategoria(producto.template);
    setCustomization({
      ...CUSTOMIZATION_DEFAULT,
      color: producto?.color ?? null,
      textureUri: producto?.texture ?? null,
    });
    setZoom(1);
    setActiveTab("diseno");
  }, [producto?.id]);

  const elegirDesdeGaleria = async () => {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) return;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: (ImagePicker as any).MediaTypeOptions?.Images ?? ("images" as any),
        quality: 0.9,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.base64) {
        const mime = asset.mimeType || "image/jpeg";
        setCustomization((c) => ({ ...c, textureUri: `data:${mime};base64,${asset.base64}` }));
      } else if (asset.uri) {
        setCustomization((c) => ({ ...c, textureUri: asset.uri }));
      }
    } catch (e) {
      console.error("Error galeria:", e);
    }
  };

  const elegirDesdeArchivos = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: true,
        multiple: false,
        useGetContentAction: true,
      } as any);
      if (result.canceled) return;
      const asset = (result as any).assets?.[0];
      if (!asset) return;
      setCustomization((c) => ({ ...c, textureUri: asset.uri }));
    } catch (e) {
      console.error("Error archivos:", e);
    }
  };

  const reset = () => {
    setCustomization({
      ...CUSTOMIZATION_DEFAULT,
      color: producto?.color ?? null,
      textureUri: producto?.texture ?? null,
    });
    setZoom(1);
  };

  const enviarAlCarrito = async () => {
    const json = buildCartItemJSON(producto, categoria, customization);
    await tryAdd(json);
    setConfirmado(true);
    setTimeout(() => setConfirmado(false), 2000);
  };

  const modeloCargado = TEMPLATES[categoria] !== null;
  const precio = producto?.price;

  return (
    <View style={[styles.contenedor, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {producto ? (
          <View style={styles.cabeceraProducto}>
            <Pressable onPress={() => goToTab("home")} style={styles.botonVolver}>
              <Ionicons name="arrow-back" size={18} color={colors.text} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.tituloProducto}>{producto.name}</Text>
              <Text style={styles.subtituloProducto}>
                Personaliza tu {TEMPLATE_LABELS[categoria].toLowerCase()}
              </Text>
            </View>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
            {CATEGORIAS.map((cat) => {
              const activo = categoria === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategoria(cat)}
                  style={[styles.filtroBtn, activo && styles.filtroBtnActivo]}
                >
                  <Text style={activo ? styles.filtroTextoActivo : styles.filtroTexto}>
                    {TEMPLATE_LABELS[cat]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.visor}>
          <ModelViewer
            modelModule={TEMPLATES[categoria]}
            customization={customization}
            zoom={zoom}
            onZoomChange={setZoom}
            onCustomizationChange={setCustomization}
          />
          <View style={styles.zoomOverlay}>
            <Pressable onPress={() => setZoom((z) => Math.min(3, z + 0.2))} style={styles.zoomBtn}>
              <Ionicons name="add" size={20} color={COLORES.texto} />
            </Pressable>
            <Pressable onPress={() => setZoom((z) => Math.max(0.5, z - 0.2))} style={styles.zoomBtn}>
              <Ionicons name="remove" size={20} color={COLORES.texto} />
            </Pressable>
          </View>
          <View style={styles.gestoHint}>
            <Text style={styles.gestoHintTexto}>
              {customization.textureUri
                ? "Arrastra para mover la textura - Pinch para zoom"
                : "Arrastra para girar el modelo - Pinch para zoom"}
            </Text>
          </View>
        </View>

        {!modeloCargado && (
          <View style={styles.notaModelo}>
            <Text style={styles.notaTexto}>
              Aun no hay modelo .glb para esta categoria. Se muestra un cubo de demostracion.
            </Text>
          </View>
        )}

        <View style={styles.tabsBar}>
          {([
            { key: "diseno" as Tab, label: "Diseno", icon: "color-palette-outline" as const },
            { key: "ajustar" as Tab, label: "Ajustar", icon: "options-outline" as const },
            { key: "resumen" as Tab, label: "Resumen", icon: "cart-outline" as const },
          ]).map((t) => (
            <Pressable
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              style={[styles.tabBtn, activeTab === t.key && styles.tabBtnActivo]}
            >
              <Ionicons name={t.icon} size={16} color={activeTab === t.key ? COLORES.fondo : COLORES.suave} />
              <Text style={[styles.tabLabel, activeTab === t.key && styles.tabLabelActivo]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {activeTab === "diseno" && (
          <View style={styles.panel}>
            <Text style={styles.panelTitulo}>Color base</Text>
            <View style={styles.swatchesRow}>
              {COLOR_SWATCHES.map((c) => {
                const activo = customization.color === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCustomization((s) => ({ ...s, color: s.color === c ? null : c }))}
                    style={[styles.swatch, activo && styles.swatchActivo]}
                  >
                    <View style={[styles.swatchInner, { backgroundColor: c }]} />
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.panelTitulo}>Textura</Text>
            <Pressable onPress={() => setMenuVisible(true)} style={styles.botonSecundario}>
              <Ionicons name="add-circle-outline" size={18} color={COLORES.amarillo} />
              <Text style={styles.botonSecundarioTexto}>Anadir textura</Text>
            </Pressable>

            {customization.textureUri && (
              <View style={styles.previewContenedor}>
                <Image source={{ uri: customization.textureUri }} style={styles.previewImagen} />
                <View style={styles.previewTextos}>
                  <Text style={styles.previewTitulo}>Textura activa</Text>
                  <Text style={styles.previewSub} numberOfLines={1}>
                    {customization.textureUri.split("/").pop()}
                  </Text>
                </View>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureUri: null }))} hitSlop={8}>
                  <Ionicons name="close-circle" size={22} color={COLORES.suave} />
                </Pressable>
              </View>
            )}
          </View>
        )}

        {activeTab === "ajustar" && (
          <View style={styles.panel}>
            <Text style={styles.panelTitulo}>Posicion de la textura</Text>
            {customization.textureUri ? (
              <Text style={styles.filaLabel}>
                Arrastra sobre el modelo para mover la textura, o usa los botones de abajo.
              </Text>
            ) : (
              <Text style={styles.filaLabel}>
                Anade una textura en la pestana Diseno para ajustarla.
              </Text>
            )}
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Repetir X</Text>
              <View style={styles.stepperRow}>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRepeat: { ...s.textureRepeat, x: Math.max(1, s.textureRepeat.x - 1) } }))} style={styles.stepperBtn}>
                  <Ionicons name="remove" size={16} color={COLORES.texto} />
                </Pressable>
                <Text style={styles.stepperValor}>{customization.textureRepeat.x}</Text>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRepeat: { ...s.textureRepeat, x: Math.min(8, s.textureRepeat.x + 1) } }))} style={styles.stepperBtn}>
                  <Ionicons name="add" size={16} color={COLORES.texto} />
                </Pressable>
              </View>
            </View>
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Repetir Y</Text>
              <View style={styles.stepperRow}>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRepeat: { ...s.textureRepeat, y: Math.max(1, s.textureRepeat.y - 1) } }))} style={styles.stepperBtn}>
                  <Ionicons name="remove" size={16} color={COLORES.texto} />
                </Pressable>
                <Text style={styles.stepperValor}>{customization.textureRepeat.y}</Text>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRepeat: { ...s.textureRepeat, y: Math.min(8, s.textureRepeat.y + 1) } }))} style={styles.stepperBtn}>
                  <Ionicons name="add" size={16} color={COLORES.texto} />
                </Pressable>
              </View>
            </View>
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Rotacion</Text>
              <View style={styles.stepperRow}>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRotation: (s.textureRotation + 270) % 360 }))} style={styles.stepperBtn}>
                  <Ionicons name="remove" size={16} color={COLORES.texto} />
                </Pressable>
                <Text style={styles.stepperValor}>{customization.textureRotation} grados</Text>
                <Pressable onPress={() => setCustomization((s) => ({ ...s, textureRotation: (s.textureRotation + 90) % 360 }))} style={styles.stepperBtn}>
                  <Ionicons name="add" size={16} color={COLORES.texto} />
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {activeTab === "resumen" && (
          <View style={styles.panel}>
            <Text style={styles.panelTitulo}>Resumen</Text>
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Producto</Text>
              <Text style={styles.filaValor}>{producto?.name ?? TEMPLATE_LABELS[categoria]}</Text>
            </View>
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Color</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                {customization.color && (
                  <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: customization.color, borderWidth: 1, borderColor: COLORES.borde }} />
                )}
                <Text style={styles.filaValor}>{customization.color ?? "Sin color"}</Text>
              </View>
            </View>
            <View style={styles.fila}>
              <Text style={styles.filaLabel}>Textura</Text>
              <Text style={styles.filaValor}>{customization.textureUri ? "Personalizada" : "Sin textura"}</Text>
            </View>
            {precio !== undefined && (
              <View style={styles.notaPrecio}>
                <Text style={styles.notaPrecioLabel}>Precio</Text>
                <Text style={styles.notaPrecioValor}>${precio.toFixed(2)}</Text>
              </View>
            )}
            <Pressable
              onPress={enviarAlCarrito}
              style={({ pressed }) => [styles.botonPrincipal, pressed && styles.botonPrincipalPresionado]}
            >
              <Text style={styles.botonPrincipalTexto}>
                {confirmado ? "Anadido al carrito" : "Anadir al carrito"}
              </Text>
              <Ionicons name={confirmado ? "checkmark-circle" : "cart-outline"} size={20} color={COLORES.fondo} />
            </Pressable>
            <Pressable onPress={reset} style={styles.botonSecundario}>
              <Ionicons name="refresh-outline" size={16} color={COLORES.amarillo} />
              <Text style={styles.botonSecundarioTexto}>Restablecer</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <TextureSourceMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onGaleria={elegirDesdeGaleria}
        onArchivos={elegirDesdeArchivos}
        onUrl={() => setCloudVisible(true)}
      />

      <CloudTextureModal
        visible={cloudVisible}
        onClose={() => setCloudVisible(false)}
        onSelect={(url) => setCustomization((c) => ({ ...c, textureUri: url }))}
      />
    </View>
  );
}