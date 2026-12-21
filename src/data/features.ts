import type { FeatureDefinition, FeatureGroupDefinition } from '../types/prediction';

export const FEATURE_GROUPS: FeatureGroupDefinition[] = [
  {
    id: 'mean',
    title: 'Mean measurements',
    index: '01',
    description: 'Average of the ten cell-nucleus measurements across the sampled image.',
  },
  {
    id: 'standard_error',
    title: 'Standard error measurements',
    index: '02',
    description: 'Standard error of each measurement across the sampled nuclei.',
  },
  {
    id: 'worst',
    title: 'Worst measurements',
    index: '03',
    description: 'Mean of the three largest values for each measurement.',
  },
];

const BASE_FEATURES: Array<{
  slug: string;
  label: string;
  short: string;
  min: number;
  max: number;
  example: number;
}> = [
  { slug: 'radius', label: 'Radius', short: 'radius', min: 6.981, max: 28.11, example: 17.99 },
  { slug: 'texture', label: 'Texture', short: 'texture', min: 9.71, max: 39.28, example: 10.38 },
  { slug: 'perimeter', label: 'Perimeter', short: 'perimeter', min: 43.79, max: 188.5, example: 122.8 },
  { slug: 'area', label: 'Area', short: 'area', min: 143.5, max: 2501, example: 1001 },
  { slug: 'smoothness', label: 'Smoothness', short: 'smoothness', min: 0.05263, max: 0.1634, example: 0.1184 },
  { slug: 'compactness', label: 'Compactness', short: 'compactness', min: 0.01938, max: 0.3454, example: 0.2776 },
  { slug: 'concavity', label: 'Concavity', short: 'concavity', min: 0, max: 0.4268, example: 0.3001 },
  { slug: 'concave points', label: 'Concave points', short: 'concave pts', min: 0, max: 0.2012, example: 0.1471 },
  { slug: 'symmetry', label: 'Symmetry', short: 'symmetry', min: 0.106, max: 0.304, example: 0.2419 },
  { slug: 'fractal dimension', label: 'Fractal dimension', short: 'fractal dim', min: 0.04996, max: 0.09744, example: 0.07871 },
];

const GROUP_SPECS: Array<{
  id: FeatureDefinition['group'];
  prefix: string;
  ranges: Record<string, { min: number; max: number; example: number }>;
}> = [
  {
    id: 'mean',
    prefix: 'mean',
    ranges: {},
  },
  {
    id: 'standard_error',
    prefix: 'standard error',
    ranges: {
      radius: { min: 0.1115, max: 2.873, example: 1.095 },
      texture: { min: 0.3602, max: 4.885, example: 0.9053 },
      perimeter: { min: 0.757, max: 21.98, example: 8.589 },
      area: { min: 6.802, max: 542.2, example: 153.4 },
      smoothness: { min: 0.001713, max: 0.03113, example: 0.006399 },
      compactness: { min: 0.002252, max: 0.1354, example: 0.04904 },
      concavity: { min: 0, max: 0.396, example: 0.05373 },
      'concave points': { min: 0, max: 0.05279, example: 0.01587 },
      symmetry: { min: 0.007882, max: 0.07895, example: 0.03003 },
      'fractal dimension': { min: 0.000895, max: 0.0315, example: 0.006193 },
    },
  },
  {
    id: 'worst',
    prefix: 'worst',
    ranges: {
      radius: { min: 7.93, max: 36.04, example: 25.38 },
      texture: { min: 12.02, max: 49.54, example: 17.33 },
      perimeter: { min: 50.41, max: 251.2, example: 184.6 },
      area: { min: 185.2, max: 4254, example: 2019 },
      smoothness: { min: 0.07117, max: 0.2226, example: 0.1622 },
      compactness: { min: 0.02729, max: 1.058, example: 0.6656 },
      concavity: { min: 0, max: 1.252, example: 0.7119 },
      'concave points': { min: 0, max: 0.291, example: 0.2654 },
      symmetry: { min: 0.1565, max: 0.6638, example: 0.4601 },
      'fractal dimension': { min: 0.05504, max: 0.2075, example: 0.1189 },
    },
  },
];

function decimalsFor(step: number): number {
  if (step >= 1) return 0;
  return Math.min(6, Math.max(0, Math.ceil(-Math.log10(step))));
}

export const FEATURES: FeatureDefinition[] = GROUP_SPECS.flatMap((group) =>
  BASE_FEATURES.map((base) => {
    const range = group.ranges[base.slug] ?? base;
    const span = range.max - range.min;
    const step = span > 100 ? 0.1 : span > 10 ? 0.01 : span > 1 ? 0.001 : span > 0.1 ? 0.0001 : 0.00001;
    const digits = Math.max(2, decimalsFor(step));
    return {
      key: `${group.prefix} ${base.slug}`,
      label: `${group.id === 'mean' ? 'Mean' : group.id === 'worst' ? 'Worst' : 'Standard error'} ${base.label.toLowerCase()}`,
      shortLabel: base.short,
      group: group.id,
      min: range.min,
      max: range.max,
      step,
      placeholder: (range.min + span * 0.35).toFixed(digits),
      example: range.example,
      unit: base.slug === 'area' ? 'px²' : undefined,
    };
  }),
);

export const FEATURE_BY_KEY: Record<string, FeatureDefinition> = FEATURES.reduce(
  (map, feature) => {
    map[feature.key] = feature;
    return map;
  },
  {} as Record<string, FeatureDefinition>,
);

export function emptyFeatureForm(): Record<string, string> {
  return FEATURES.reduce<Record<string, string>>((form, feature) => {
    form[feature.key] = '';
    return form;
  }, {});
}

export function exampleFeatureForm(): Record<string, string> {
  return FEATURES.reduce<Record<string, string>>((form, feature) => {
    form[feature.key] = String(feature.example);
    return form;
  }, {});
}
