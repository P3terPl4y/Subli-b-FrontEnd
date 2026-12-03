// Configuración de personalización que viaja con el item al carrito.
export type Customization = {
  color: string | null;
  textureUri: string | null;
  // Repetición del UV (1 = sin repetir, 2 = tile 2x2, etc.)
  textureRepeat: { x: number; y: number };
  // Rotación de la textura en grados (0, 90, 180, 270)
  textureRotation: number;
  // Desplazamiento de la textura sobre el UV (-1 a 1 típicamente)
  textureOffset: { x: number; y: number };
};

export const CUSTOMIZATION_DEFAULT: Customization = {
  color: null,
  textureUri: null,
  textureRepeat: { x: 1, y: 1 },
  textureRotation: 0,
  textureOffset: { x: 0, y: 0 },
};

export const COLOR_SWATCHES: string[] = [
  '#ffffff', '#0b0b0c', '#ffd500', '#e04a55', '#4fc7a1',
  '#0755c9', '#8e44ad', '#e67e22', '#7f8c8d', '#b8860b',
];
