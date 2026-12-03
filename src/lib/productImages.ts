// Mapa estático de imágenes locales por ID de producto.
// require() debe ser estático en React Native, no dinámico.
export const PRODUCT_IMAGES: Record<number, any> = {
  1: require('../../assets/products/placeholder.png'),
  2: require('../../assets/products/placeholder.png'),
  3: require('../../assets/products/placeholder.png'),
  4: require('../../assets/products/placeholder.png'),
};

// Imagen de fallback global
export const FALLBACK_IMAGE = require('../../assets/products/placeholder.png');
