import type { TemplateCategory } from './templates';

export type Product = {
  id: number;
  name: string;
  description?: string;
  price: number;
  // Miniatura del catálogo (la que se ve en la card del home)
  image?: string;
  badge?: 'nuevo' | 'oferta' | null;
  // Plantilla 3D a cargar en el editor
  template?: TemplateCategory;
  // Color base del material (hex, ej: '#3b5998')
  color?: string;
  // Textura opcional que se superpone al color
  texture?: string;
};
