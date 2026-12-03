import type { ReactNode } from 'react';
import type { SvgPrimitives } from './primitives';

/**
 * Detailed line-art for every EYE-group trait option. Each node is the inner SVG
 * of a 0 0 48 48 canvas (see TraitIcon), stroked in `currentColor` so it adapts
 * to the theme. Iris = outlined circle + filled pupil.
 */

export const makeEyeIcons = (
  P: SvgPrimitives
): Record<string, Record<string, ReactNode>> => {
  const { Path, Circle } = P;

  const Iris = ({
    cx,
    cy,
    r,
  }: {
    cx: number;
    cy: number;
    r: number;
  }): ReactNode => (
    <>
      <Circle cx={cx} cy={cy} r={r} />
      <Circle
        cx={cx}
        cy={cy}
        r={Math.max(1.4, r * 0.38)}
        fill="currentColor"
        stroke="none"
      />
    </>
  );

  /** A compact almond eye centred at (cx,25), used where a reference eye is enough. */
  const SmallEye = ({ cx }: { cx: number }): ReactNode => (
    <>
      <Path d={`M${cx - 7} 25 Q${cx} 20 ${cx + 7} 25`} />
      <Path d={`M${cx - 7} 25 Q${cx} 29 ${cx + 7} 25`} />
      <Circle cx={cx} cy="25" r="2.6" fill="currentColor" stroke="none" />
    </>
  );

  const crease = (y: number): ReactNode => (
    <Path d={`M12 ${y} Q24 ${y - 3} 36 ${y}`} />
  );

  return {
    eyeShape: {
      almond: (
        <>
          <Path d="M7 25 Q24 15 41 25" />
          <Path d="M7 25 Q24 32 41 25" />
          <Iris cx={24} cy={25} r={5.5} />
        </>
      ),
      round: (
        <>
          <Path d="M9 24 Q24 12 39 24" />
          <Path d="M9 24 Q24 35 39 24" />
          <Iris cx={24} cy={24} r={7} />
        </>
      ),
      upturned: (
        <>
          <Path d="M8 29 Q22 17 41 21" />
          <Path d="M8 29 Q24 31 41 21" />
          <Iris cx={22} cy={25} r={5} />
        </>
      ),
      downturned: (
        <>
          <Path d="M8 21 Q24 16 41 29" />
          <Path d="M8 21 Q22 31 41 29" />
          <Iris cx={24} cy={24} r={5} />
        </>
      ),
      hooded: (
        <>
          <Path d="M8 22 Q24 14 40 22" />
          <Path d="M9 26 Q24 21 39 26" />
          <Path d="M9 26 Q24 31 39 26" />
          <Iris cx={24} cy={26} r={4.2} />
        </>
      ),
    },

    eyeSize: {
      small: (
        <>
          <Path d="M15 25 Q24 20 33 25" />
          <Path d="M15 25 Q24 30 33 25" />
          <Iris cx={24} cy={25} r={3} />
        </>
      ),
      medium: (
        <>
          <Path d="M11 25 Q24 18 37 25" />
          <Path d="M11 25 Q24 31 37 25" />
          <Iris cx={24} cy={25} r={4.5} />
        </>
      ),
      large: (
        <>
          <Path d="M7 25 Q24 14 41 25" />
          <Path d="M7 25 Q24 34 41 25" />
          <Iris cx={24} cy={25} r={6.5} />
        </>
      ),
    },

    eyeSpacing: {
      'close-set': (
        <>
          <SmallEye cx={18} />
          <SmallEye cx={30} />
        </>
      ),
      average: (
        <>
          <SmallEye cx={14} />
          <SmallEye cx={34} />
        </>
      ),
      'wide-set': (
        <>
          <SmallEye cx={10} />
          <SmallEye cx={38} />
        </>
      ),
    },

    orbitalDepth: {
      shallow: (
        <>
          <Path d="M9 18 Q24 15 39 18" />
          <Path d="M9 27 Q24 20 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={26} r={4.5} />
        </>
      ),
      average: (
        <>
          <Path d="M9 15 Q24 12 39 15" />
          <Path d="M9 28 Q24 21 39 28" />
          <Path d="M9 28 Q24 33 39 28" />
          <Iris cx={24} cy={27} r={4.5} />
        </>
      ),
      deep: (
        <>
          <Path d="M9 13 Q24 10 39 13" />
          <Path d="M11 18 Q24 23 37 18" opacity="0.5" />
          <Path d="M10 29 Q24 23 38 29" />
          <Path d="M10 29 Q24 34 38 29" />
          <Iris cx={24} cy={28} r={4.3} />
        </>
      ),
    },

    canthalTilt: {
      negative: (
        <>
          <Path d="M8 22 Q24 17 41 28" />
          <Path d="M8 22 Q22 30 41 28" />
          <Iris cx={23} cy={24} r={4.5} />
          <Path d="M6 21 L42 30" strokeDasharray="3 3" opacity="0.45" />
        </>
      ),
      neutral: (
        <>
          <Path d="M7 25 Q24 16 41 25" />
          <Path d="M7 25 Q24 32 41 25" />
          <Iris cx={24} cy={25} r={5} />
          <Path d="M6 25 L42 25" strokeDasharray="3 3" opacity="0.45" />
        </>
      ),
      positive: (
        <>
          <Path d="M8 28 Q24 17 41 22" />
          <Path d="M8 28 Q22 31 41 22" />
          <Iris cx={23} cy={25} r={4.5} />
          <Path d="M6 29 L42 20" strokeDasharray="3 3" opacity="0.45" />
        </>
      ),
    },

    lidType: {
      double: (
        <>
          {crease(20)}
          <Path d="M10 26 Q24 18 38 26" />
          <Path d="M10 26 Q24 32 38 26" />
          <Iris cx={24} cy={26} r={4.8} />
        </>
      ),
      monolid: (
        <>
          <Path d="M9 25 Q24 20 39 25" />
          <Path d="M9 25 Q24 29 39 25" />
          <Iris cx={24} cy={25} r={4.5} />
        </>
      ),
      hooded: (
        <>
          <Path d="M8 22 Q24 14 40 22" />
          <Path d="M9 26 Q24 21 39 26" />
          <Path d="M9 26 Q24 31 39 26" />
          <Iris cx={24} cy={26} r={4.2} />
        </>
      ),
      'deep-set': (
        <>
          <Path d="M9 14 Q24 11 39 14" />
          <Path d="M10 19 Q24 24 38 19" opacity="0.5" />
          <Path d="M10 29 Q24 23 38 29" />
          <Path d="M10 29 Q24 34 38 29" />
          <Iris cx={24} cy={28} r={4.3} />
        </>
      ),
      prominent: (
        <>
          <Path d="M9 24 Q24 12 39 24" />
          <Path d="M9 24 Q24 35 39 24" />
          <Iris cx={24} cy={24} r={6.2} />
          <Circle cx="21" cy="21" r="1" fill="currentColor" stroke="none" />
        </>
      ),
    },

    lidCrease: {
      none: (
        <>
          <Path d="M9 26 Q24 20 39 26" />
          <Path d="M9 26 Q24 31 39 26" />
          <Iris cx={24} cy={26} r={4.6} />
        </>
      ),
      single: (
        <>
          {crease(20)}
          <Path d="M9 27 Q24 21 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={27} r={4.4} />
        </>
      ),
      double: (
        <>
          {crease(20)}
          {crease(16)}
          <Path d="M9 27 Q24 21 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={27} r={4.2} />
        </>
      ),
      triple: (
        <>
          {crease(20)}
          {crease(16.5)}
          {crease(13)}
          <Path d="M9 28 Q24 22 39 28" />
          <Path d="M9 28 Q24 33 39 28" />
          <Iris cx={24} cy={28} r={4} />
        </>
      ),
    },

    lidFoldHeight: {
      low: (
        <>
          {crease(23)}
          <Path d="M9 27 Q24 22 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={27} r={4.3} />
        </>
      ),
      medium: (
        <>
          {crease(19)}
          <Path d="M9 27 Q24 21 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={27} r={4.3} />
        </>
      ),
      high: (
        <>
          {crease(14)}
          <Path d="M9 27 Q24 21 39 27" />
          <Path d="M9 27 Q24 32 39 27" />
          <Iris cx={24} cy={27} r={4.3} />
        </>
      ),
    },

    epicanthicFold: {
      none: (
        <>
          <Path d="M7 25 Q24 16 41 25" />
          <Path d="M7 25 Q24 32 41 25" />
          <Iris cx={24} cy={25} r={5} />
        </>
      ),
      slight: (
        <>
          <Path d="M9 25 Q24 16 41 25" />
          <Path d="M9 25 Q24 32 41 25" />
          <Path d="M10 21 Q13 25 10 29" />
          <Iris cx={25} cy={25} r={4.6} />
        </>
      ),
      pronounced: (
        <>
          <Path d="M12 25 Q26 16 41 25" />
          <Path d="M12 25 Q26 32 41 25" />
          <Path d="M13 19 Q18 25 12 31" />
          <Iris cx={27} cy={25} r={4.4} />
        </>
      ),
    },

    scleralShow: {
      none: (
        <>
          <Path d="M8 25 Q24 17 40 25" />
          <Path d="M8 25 Q24 32 40 25" />
          <Iris cx={24} cy={25} r={6} />
        </>
      ),
      lower: (
        <>
          <Path d="M8 24 Q24 16 40 24" />
          <Path d="M8 24 Q24 33 40 24" />
          <Iris cx={24} cy={22} r={4.6} />
        </>
      ),
      'upper-and-lower': (
        <>
          <Path d="M8 24 Q24 14 40 24" />
          <Path d="M8 24 Q24 35 40 24" />
          <Iris cx={24} cy={24} r={3.6} />
        </>
      ),
    },
  };
};
