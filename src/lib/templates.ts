export type TemplateCategory = 'pullover' | 'gorra' | 'vaso' | 'pantalon' | 'short';

// require() del modelo .glb por categoría.
// Ajusta el nombre del archivo si en assets/3D/ se llama distinto.
export const TEMPLATES: Record<TemplateCategory, number | null> = {
  pullover: require('../../assets/3D/pullober.glb'),
  gorra: null,
  vaso: null,
  pantalon: null,
  short: null,
};

export const TEMPLATE_LABELS: Record<TemplateCategory, string> = {
  pullover: 'Pullover',
  gorra: 'Gorra',
  vaso: 'Vaso',
  pantalon: 'Pantalón',
  short: 'Short',
};
