import {
  HAIRSTYLE_CATALOG,
  type FaceSpec,
  type FormaHead,
} from '@sudobility/characterbuilder_types';

export type HeadValues = FormaHead['values'];

const faceShapes: Record<NonNullable<FaceSpec['faceShape']>, HeadValues> = {
  oval: { jawTaper: 0.18, chinRound: 0.18 },
  round: { width: 0.38, lowerFace: -0.28, cheekFill: 0.48, jawRound: 0.48 },
  square: { chinWidth: 0.42, mandible: 0.5, jawRound: -0.36, jawTaper: -0.25 },
  rectangular: {
    lowerFace: 0.45,
    chinWidth: 0.37,
    mandible: 0.4,
    jawTaper: -0.22,
  },
  heart: { malarX: 0.42, jawTaper: 0.48, chinWidth: -0.4, templeSpan: 0.26 },
  diamond: {
    malarX: 0.52,
    templeSpan: -0.32,
    chinWidth: -0.28,
    jawTaper: 0.32,
  },
  triangle: {
    templeSpan: -0.26,
    mandible: 0.4,
    chinWidth: 0.18,
    jawTaper: -0.24,
  },
  trapezoid: {
    templeSpan: -0.2,
    mandible: 0.42,
    chinWidth: 0.33,
    jawTaper: -0.38,
  },
};

const scales = [
  ['skullHeight', 'crown', 'low', 'tall'],
  ['temporalWidth', 'templeSpan', 'narrow', 'wide'],
  ['foreheadHeight', 'foreheadHeight', 'low', 'tall'],
  ['foreheadBreadth', 'templeSpan', 'narrow', 'broad'],
  ['browRidge', 'browBone', 'flat', 'heavy'],
  ['eyeSize', 'eyeSize', 'small', 'large'],
  ['eyeSpacing', 'spacing', 'close-set', 'wide-set'],
  ['orbitalDepth', 'eyeDepth', 'shallow', 'deep'],
  ['canthalTilt', 'slant', 'negative', 'positive'],
  ['browHeight', 'browHeight', 'low', 'high'],
  ['browArch', 'browArch', 'flat', 'high'],
  ['browThickness', 'browThick', 'thin', 'thick'],
  ['browDensity', 'browDensity', 'sparse', 'full'],
  ['noseSize', 'nasal', 'small', 'large'],
  ['noseLength', 'noseLength', 'short', 'long'],
  ['noseBridgeHeight', 'bridge', 'low', 'high'],
  ['noseBridgeWidth', 'rootWidth', 'narrow', 'wide'],
  ['noseWidth', 'alar', 'narrow', 'wide'],
  ['alarBaseWidth', 'alar', 'narrow', 'wide'],
  ['noseTipProjection', 'tip', 'shallow', 'projecting'],
  ['noseTipRotation', 'rotation', 'downturned', 'upturned'],
  ['nostrils', 'nostril', 'narrow', 'flared'],
  ['columella', 'columella', 'retracted', 'hanging'],
  ['lipProjection', 'lipDepth', 'flat', 'protruding'],
  ['cheekFullness', 'cheekFill', 'gaunt', 'full'],
  ['cheekboneHeight', 'malar', 'low', 'high'],
  ['cheekboneWidth', 'malarX', 'narrow', 'wide'],
  ['cheekboneProjection', 'zygoma', 'flat', 'prominent'],
  ['earSize', 'earScale', 'small', 'large'],
  ['jawWidth', 'mandible', 'narrow', 'wide'],
  ['jawLength', 'jawDrop', 'short', 'long'],
  ['jawDefinition', 'jawEdge', 'soft', 'defined'],
  ['jawAngle', 'gonialShape', 'soft', 'sharp'],
  ['chinProjection', 'chinOut', 'receding', 'prominent'],
  ['chinHeight', 'chin', 'short', 'long'],
] as const satisfies readonly (readonly [
  keyof FaceSpec,
  keyof HeadValues,
  string,
  string,
])[];

const hairColors: Record<NonNullable<FaceSpec['hairColor']>, string> = {
  black: '#201916',
  'dark-brown': '#35231b',
  brown: '#4d2d21',
  'light-brown': '#785537',
  blonde: '#ad8a55',
  red: '#85371d',
  auburn: '#5c3029',
  grey: '#969393',
  white: '#ddd8d3',
  'salt-and-pepper': '#716b69',
};

const complexions: Record<
  NonNullable<FaceSpec['skinTone']>,
  [number, number, number]
> = {
  'very-fair': [1.15, 1.16, 1.18],
  fair: [1.08, 1.08, 1.1],
  light: [1, 1, 1],
  medium: [0.95, 0.87, 0.8],
  tan: [0.86, 0.73, 0.64],
  brown: [0.7, 0.55, 0.47],
  'dark-brown': [0.53, 0.4, 0.34],
  deep: [0.4, 0.29, 0.25],
};

const clamp = (value: number) => Math.max(-0.65, Math.min(0.65, value));
const scaled = (value: unknown, low: string, high: string) =>
  value === low ? -0.45 : value === high ? 0.45 : 0;
const adjust = (value: number | undefined, middle: number, range: number) =>
  value === undefined ? undefined : clamp((value - middle) / range);

export function faceSpecToForma(
  spec: FaceSpec,
  grooms: HeadValues[]
): FormaHead {
  const override = spec.head3d;
  const style = HAIRSTYLE_CATALOG.find(
    (option) => option.id === spec.hairStyle
  );
  const preset =
    override?.groom ??
    (style && 'formaPreset' in style ? style.formaPreset : undefined);
  const makeHair =
    spec.hairStyle !== 'bald' && (preset !== undefined || !style);
  const values: HeadValues = {
    ...grooms[preset ?? 0],
    ...faceShapes[spec.faceShape ?? 'oval'],
    feminine: spec.sex === 'female' ? 1 : 0,
    wave:
      spec.hairTexture === 'straight'
        ? 0
        : spec.hairTexture === 'wavy'
          ? 0.32
          : spec.hairTexture === 'curly' || spec.hairTexture === 'coily'
            ? 0.67
            : grooms[preset ?? 0]?.wave,
    fiberDensity:
      spec.hairDensity === 'thin'
        ? 0.7
        : spec.hairDensity === 'thick'
          ? 1.3
          : 1,
    recession:
      spec.hairline === 'receding' || spec.balding === 'temple-recession'
        ? 0.55
        : spec.balding === 'norwood-advanced'
          ? 0.84
          : undefined,
  };
  for (const [trait, key, low, high] of scales) {
    if (spec[trait] === undefined) continue;
    values[key] = clamp((values[key] ?? 0) + scaled(spec[trait], low, high));
  }
  const lowerFace = scaled(
    spec.facialProportion,
    'euryprosopic',
    'leptoprosopic'
  );
  values.lowerFace = clamp((values.lowerFace ?? 0) + lowerFace);
  if (spec.eyeOpeningRatioPercent !== undefined)
    values.upperLid = adjust(spec.eyeOpeningRatioPercent, 32, 30);

  const fullness = scaled(spec.lipFullness, 'thin', 'full');
  values.upperLip =
    adjust(spec.upperVermilionHeightMm, 8, 12) ??
    clamp(fullness + (spec.lipRatio === 'fuller-upper' ? 0.23 : 0));
  values.lowerLip =
    adjust(spec.lowerVermilionHeightMm, 10, 14) ??
    clamp(fullness + (spec.lipRatio === 'fuller-lower' ? 0.23 : 0));
  values.mouthWidth =
    adjust(spec.mouthWidthMm, 51, 31) ??
    scaled(spec.mouthWidth, 'narrow', 'wide');
  values.philtrum =
    adjust(spec.philtrumLengthMm, 15, 16) ??
    scaled(spec.philtrumLength, 'short', 'long');
  if (spec.chinShape === 'pointed') values.chinWidth = -0.48;
  if (spec.chinShape === 'square' || spec.chinShape === 'broad')
    values.chinWidth = 0.47;
  if (spec.chinShape === 'round') values.chinRound = 0.46;
  if (spec.jowls === 'developed') values.jowl = 0.54;
  if (spec.submentalFullness === 'double-chin') values.submental = 0.55;
  if (spec.earProtrusion === 'protruding') values.ears = 0.4;
  if (spec.browShape === 'straight') values.browArch = -0.38;

  return {
    ...override,
    version: '7.8.0',
    values: { ...values, ...override?.values },
    flags: { hair: makeHair, specs: false, live: false, ...override?.flags },
    hairColor:
      override?.hairColor ?? (spec.hairColor && hairColors[spec.hairColor]),
    skinTint:
      override?.skinTint ?? (spec.skinTone && complexions[spec.skinTone]),
  };
}
