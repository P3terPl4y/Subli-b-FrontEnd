// Genera el JSON completo de un item del carrito con su personalización.
// Incluye producto, color, textura, posición, escala y rotación.
import type { Product } from "./types";
import type { Customization } from "./customization";

export type CartItemJSON = {
  itemId: string;
  productId: number | null;
  productName: string;
  price: number;
  template: string | null;
  color: string | null;
  textureUri: string | null;
  textureRepeat: { x: number; y: number };
  textureRotation: number;
  textureOffset: { x: number; y: number };
  addedAt: string;
};

export function buildCartItemJSON(
  product: Product | null,
  category: string,
  customization: Customization
): CartItemJSON {
  return {
    itemId: `${category}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId: product?.id ?? null,
    productName: product?.name ?? category,
    price: product?.price ?? 0,
    template: product?.template ?? category,
    color: customization.color,
    textureUri: customization.textureUri,
    textureRepeat: customization.textureRepeat,
    textureRotation: customization.textureRotation,
    textureOffset: customization.textureOffset,
    addedAt: new Date().toISOString(),
  };
}