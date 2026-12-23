import { describe, expect, it } from 'vitest';
import { featureGroupsFor } from '../form/animal-metadata';
import { portraitPhotoInput } from './lookalike';

const photo = 'data:image/jpeg;base64,photo';
const head = 'data:image/jpeg;base64,head';
const form = {
  photo,
  photoTraits: { sex: 'female', hairColor: 'blonde', hairStyle: 'blunt-bob' },
  animal: false,
  description: 'A character with a soft smile',
  groups: featureGroupsFor('human'),
  traits: { sex: 'female', hairColor: 'blonde', hairStyle: 'center-part' },
  specifiedAttributes: new Set(['hairColor']),
  preservePhotoHairstyle: false,
};

describe('portrait photo input', () => {
  it('keeps the original photo out of the render when only its traits are used', () => {
    const input = portraitPhotoInput({
      ...form,
      lookalikeLevel: null,
      requestedHairstyle: 'center-part',
    });
    expect(input.referenceImage).toBeUndefined();
    expect(input.params).toEqual({ requestedHairstyle: 'center-part' });
    expect(input.description).toBe(form.description);
  });

  it('uses the photo when its hairstyle is requested separately from resemblance', () => {
    const input = portraitPhotoInput({
      ...form,
      lookalikeLevel: null,
      preservePhotoHairstyle: true,
    });
    expect(input.referenceImage).toBe(photo);
    expect(input.params).toEqual({ preservePhotoHairstyle: true });
  });

  it('sends resemblance with the selected hairstyle and the explicit trait edits', () => {
    const input = portraitPhotoInput({
      ...form,
      lookalikeLevel: 'medium',
      requestedHairstyle: 'center-part',
    });
    expect(input.referenceImage).toBe(photo);
    expect(input.params).toEqual({
      lookalikeLevel: 'medium',
      requestedHairstyle: 'center-part',
    });
    expect(input.description).toContain('Explicit attribute overrides');
    expect(input.description).toMatch(/center[ -]part/i);
    expect(input.description).toContain('Hair / Color = Blonde');
    expect(input.description).not.toContain('blunt-bob');
  });

  it('hands off the approved head and photo to the client without an extra resemblance prompt', () => {
    const input = portraitPhotoInput({
      ...form,
      lookalikeLevel: 'high',
      approvedHead: head,
      requestedHairstyle: 'center-part',
    });
    expect(input.approvedHead).toBe(head);
    expect(input.referenceImage).toBe(photo);
    expect(input.params).toEqual({
      lookalikeLevel: 'high',
      requestedHairstyle: 'center-part',
    });
    expect(input.description).toBe(form.description);
  });
});
