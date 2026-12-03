import type { ReactNode } from 'react';
import type { FaceSpec } from '@sudobility/characterbuilder_types';
import type { SvgPrimitives } from './primitives';
import { makeEyeIcons } from './eyes';
import { makeFaceIcons } from './face';
import { makeBrowIcons } from './eyebrows';
import { makeNoseIcons } from './nose';
import { makeMouthIcons } from './mouth';
import { makeStructureIcons } from './structure';
import { makeCheekIcons } from './cheeks';
import { makeEarIcons } from './ears';
import { makeJawIcons } from './jaw';
import { makeColorIcons } from './colors';
import { makeTeethIcons } from './teeth';
import { makeSkinIcons } from './skin';
import { makeHairIcons } from './hair';
import { makeEye2Icons } from './eyes2';
import { makeMiscIcons } from './misc';

export type { SvgPrimitives };

/**
 * Registry of detailed line-art for FaceSpec trait options, keyed by trait → option
 * value. Built family-by-family; a trait/option with no art simply renders no icon.
 * Every glyph is the inner SVG of a 0 0 48 48 canvas, stroked in `currentColor` so
 * it adapts to the active (light/dark) theme. The injected `P` primitives let the
 * same geometry render on web (DOM) and React Native (react-native-svg).
 */
export function makeTraitRegistry(
  P: SvgPrimitives
): Partial<Record<keyof FaceSpec, Record<string, ReactNode>>> {
  return {
    ...(makeEyeIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeFaceIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeBrowIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeNoseIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeMouthIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeStructureIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeCheekIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeEarIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeJawIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeTeethIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeSkinIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeHairIcons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeEye2Icons(P) as Record<string, Record<string, ReactNode>>),
    ...(makeMiscIcons(P) as Record<string, Record<string, ReactNode>>),
    // Colors last so swatches win for any trait also keyed elsewhere.
    ...(makeColorIcons(P) as Record<string, Record<string, ReactNode>>),
  };
}

/**
 * Hybrid coloring: each line-art FAMILY gets a tasteful, anatomically-evocative
 * accent (applied as the svg's `color`, which its `currentColor` strokes/fills
 * resolve to). Mid-tone hues so they read on both light and dark themes. The real
 * color-swatch traits (hair/iris/skin/teeth colour) are left out — their nodes
 * fill with the actual colour and shouldn't be tinted.
 *
 * FAMILY_ACCENT depends only on trait keys (not on the rendered primitives), so it
 * is computed once by building each family with string-primitive probes.
 */
const PROBE: SvgPrimitives = {
  Path: 'path',
  Circle: 'circle',
  Rect: 'rect',
  Ellipse: 'ellipse',
  G: 'g',
};

export const FAMILY_ACCENT: Partial<Record<keyof FaceSpec, string>> = {};
const tint = (icons: Record<string, unknown>, color: string) => {
  for (const key of Object.keys(icons)) {
    FAMILY_ACCENT[key as keyof FaceSpec] = color;
  }
};
tint(makeEyeIcons(PROBE), '#6ba4cf'); //  eyes — blue
tint(makeEye2Icons(PROBE), '#6ba4cf');
tint(makeBrowIcons(PROBE), '#9a7249'); // brows — brown
tint(makeNoseIcons(PROBE), '#cf9f6f'); // nose — skin tan
tint(makeMouthIcons(PROBE), '#d47a86'); // lips — warm pink
tint(makeStructureIcons(PROBE), '#93a0b5'); // bone — slate
tint(makeJawIcons(PROBE), '#93a0b5');
tint(makeFaceIcons(PROBE), '#93a0b5');
tint(makeCheekIcons(PROBE), '#cf9f8a'); // cheeks — rosy tan
tint(makeEarIcons(PROBE), '#c89a63'); // ears — amber
tint(makeTeethIcons(PROBE), '#a9b7c2'); // teeth — enamel
tint(makeSkinIcons(PROBE), '#cda079'); // skin — tan
tint(makeHairIcons(PROBE), '#8a6a45'); // hair — brown
tint(makeMiscIcons(PROBE), '#9f93c4'); // demographics / individuating — soft violet
// Colour-swatch traits intentionally get no accent (they carry real colour).
for (const key of Object.keys(makeColorIcons(PROBE)))
  delete FAMILY_ACCENT[key as keyof FaceSpec];
