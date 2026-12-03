import { StyleSheet } from 'react-native';

export const COLORES = {
  fondo: '#0b0b0c',
  texto: '#fafafa',
  suave: '#aaa9ad',
  amarillo: '#ffd500',
  amarilloPresionado: '#e6c000',
  superficie: '#141415',
  superficieAlta: '#1c1c1e',
  borde: '#ffffff18',
  rojo: '#c91d2b',
  rojoSuave: '#c91d2b18',
  rojoTexto: '#ff8a92',
  visorBg: '#3a3a3e',
};

export const styles = StyleSheet.create({
  tabsBar: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "#141415",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#ffffff18",
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
  },
  tabBtnActivo: {
    backgroundColor: "#ffd500",
  },
  tabLabel: {
    color: "#aaa9ad",
    fontSize: 12,
    fontWeight: "600",
  },
  tabLabelActivo: {
    color: "#0b0b0c",
  },
  contenedor: { flex: 1, backgroundColor: COLORES.fondo },
  scroll: { paddingBottom: 120 },

  filtros: { paddingHorizontal: 16, paddingVertical: 12 },
  filtroBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde,
    marginRight: 8,
  },
  filtroBtnActivo: { backgroundColor: COLORES.amarillo, borderColor: COLORES.amarillo },
  filtroTexto: { color: COLORES.suave, fontSize: 13, fontWeight: '500' },
  filtroTextoActivo: { color: COLORES.fondo, fontSize: 13, fontWeight: '700' },

  cabeceraProducto: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  botonVolver: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde,
    justifyContent: 'center', alignItems: 'center',
  },
  tituloProducto: { color: COLORES.texto, fontSize: 16, fontWeight: '700' },
  subtituloProducto: { color: COLORES.suave, fontSize: 12, marginTop: 2 },

  visor: {
    height: 380,
    marginHorizontal: 16,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORES.borde,
    backgroundColor: COLORES.visorBg,
    position: 'relative',
  },

  // Overlay superior: selector de modo (rotar / mover textura)
  modoOverlay: {
    position: 'absolute', top: 10, right: 10,
    flexDirection: 'row', gap: 6,
    backgroundColor: '#00000088', borderRadius: 22, padding: 4,
  },
  modoBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  modoBtnActivo: { backgroundColor: COLORES.amarillo },

  // Overlay inferior: zoom + / - y reset de rotación
  zoomOverlay: {
    position: 'absolute', bottom: 10, right: 10,
    backgroundColor: '#00000088', borderRadius: 22,
    paddingVertical: 4, paddingHorizontal: 4,
    alignItems: 'center', gap: 2,
  },
  zoomBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },

  // Hint inferior: explica qué hace el gesto según el modo
  gestoHint: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: '#00000088', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  gestoHintTexto: { color: '#d4d3d6', fontSize: 10 },

  panel: {
    marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 14,
    backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde,
    gap: 14,
  },
  panelTitulo: {
    color: COLORES.texto, fontSize: 13, fontWeight: '700',
    letterSpacing: 0.3, textTransform: 'uppercase',
  },

  swatchesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: {
    width: 36, height: 36, borderRadius: 18,
    borderWidth: 2, borderColor: 'transparent',
  },
  swatchActivo: { borderColor: COLORES.amarillo },
  swatchInner: { flex: 1, borderRadius: 16, margin: 2 },

  fila: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  filaLabel: { color: COLORES.suave, fontSize: 12 },
  filaValor: { color: COLORES.texto, fontSize: 12, fontWeight: '600' },

  botonesRow: { flexDirection: 'row', gap: 10 },
  botonSecundario: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: COLORES.amarillo,
  },
  botonSecundarioTexto: { color: COLORES.amarillo, fontSize: 13, fontWeight: '600' },

  previewContenedor: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 10, borderRadius: 10,
    backgroundColor: COLORES.superficieAlta, borderWidth: 1, borderColor: COLORES.borde,
  },
  previewImagen: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#000' },
  previewTextos: { flex: 1 },
  previewTitulo: { color: COLORES.texto, fontSize: 12, fontWeight: '600' },
  previewSub: { color: COLORES.suave, fontSize: 10, marginTop: 2 },

  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepperBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: COLORES.superficieAlta, borderWidth: 1, borderColor: COLORES.borde,
    justifyContent: 'center', alignItems: 'center',
  },
  stepperValor: {
    color: COLORES.texto, fontSize: 13, fontWeight: '600',
    minWidth: 44, textAlign: 'center',
  },

  botonPrincipal: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 14, borderRadius: 12,
    backgroundColor: COLORES.amarillo, marginTop: 4,
  },
  botonPrincipalPresionado: { backgroundColor: COLORES.amarilloPresionado },
  botonPrincipalTexto: { color: COLORES.fondo, fontSize: 15, fontWeight: '700' },

  notaPrecio: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORES.borde,
  },
  notaPrecioLabel: { color: COLORES.suave, fontSize: 12 },
  notaPrecioValor: { color: COLORES.amarillo, fontSize: 18, fontWeight: '700' },

  notaModelo: {
    marginHorizontal: 16, marginTop: 12, padding: 12, borderRadius: 8,
    backgroundColor: '#ffd50010', borderLeftWidth: 3, borderLeftColor: COLORES.amarillo,
  },
  notaTexto: { color: COLORES.suave, fontSize: 12, lineHeight: 17 },
});
