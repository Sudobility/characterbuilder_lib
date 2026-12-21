import { describe, expect, it } from 'vitest';
import { HAIRSTYLE_CATALOG } from '@sudobility/characterbuilder_types';
import {
  HAIRSTYLE_COUNTRIES,
  hairstyleCollection,
  hairstylePreviewFile,
} from './hairstyles';

describe('hairstyle collections', () => {
  const ids = (styles: ReturnType<typeof hairstyleCollection>) =>
    styles.map((style) => style.id);

  it('shows different gender collections while keeping shared styles in both', () => {
    expect(ids(hairstyleCollection('male'))).toContain('crew-cut');
    expect(ids(hairstyleCollection('female'))).not.toContain('crew-cut');
    expect(ids(hairstyleCollection('female'))).toContain('french-bob');
    expect(ids(hairstyleCollection('male'))).not.toContain('french-bob');
    for (const sex of ['male', 'female'] as const) {
      expect(ids(hairstyleCollection(sex))).toContain('cornrows');
    }
    expect(hairstyleCollection('androgynous')).toEqual(HAIRSTYLE_CATALOG);
  });

  it('uses separate portraits for every shared hairstyle', () => {
    const men = ids(hairstyleCollection('male'));
    const women = ids(hairstyleCollection('female'));
    for (const style of men.filter((id) => women.includes(id))) {
      expect(hairstylePreviewFile(style, 'male')).not.toBe(
        hairstylePreviewFile(style, 'female')
      );
      expect(hairstylePreviewFile(style)).toBe(`${style}.webp`);
    }
    expect(hairstylePreviewFile('buzz-cut', 'female')).toBe(
      'buzz-cut-female.webp'
    );
    expect(hairstylePreviewFile('cornrows', 'male')).toBe('cornrows-male.webp');
    expect(hairstylePreviewFile('hime-cut', 'female')).toBe('hime-cut.webp');
  });

  it('intersects country and gender, and retains styles shared across countries', () => {
    expect(ids(hairstyleCollection('female', 'Japan'))).toEqual(['hime-cut']);
    expect(ids(hairstyleCollection('male', 'Japan'))).toEqual(['chonmage']);
    for (const country of ['India', 'Pakistan'] as const) {
      expect(ids(hairstyleCollection('female', country))).toContain(
        'paranda-braid'
      );
    }
    for (const country of HAIRSTYLE_COUNTRIES) {
      expect(hairstyleCollection(undefined, country).length).toBeGreaterThan(0);
    }
  });
});
