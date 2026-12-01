import {
  ANIMAL_SIZES,
  ANIMAL_AGE_STAGES,
  ANIMAL_BUILDS,
  ANIMAL_SEXES,
  ANIMAL_ACCESSORIES,
  ANIMAL_EXPRESSIONS,
  ANIMAL_EYE_COLORS,
  ANIMAL_POSES,
  COAT_COLORS,
  COAT_PATTERNS,
  DOG_COAT_LENGTHS,
  DOG_COAT_TEXTURES,
  DOG_EAR_CARRIAGES,
  DOG_EAR_SIZES,
  DOG_HEAD_SHAPES,
  DOG_LEG_LENGTHS,
  DOG_MARKINGS,
  DOG_MUZZLE_LENGTHS,
  DOG_TAIL_TYPES,
  isAnimalKind,
  type AnimalSpecies,
  type CharacterKind,
} from '@sudobility/characterbuilder_types';
import {
  FEATURE_GROUPS,
  humanize,
  type FeatureGroup,
  type FeatureMeta,
} from './metadata';

/**
 * Feature-group metadata for ANIMAL species, the analog of the human
 * {@link FEATURE_GROUPS}. Every species reuses the shared groups (basics, color,
 * staging, detail); each adds its own anatomy groups. `featureGroupsFor(kind)`
 * returns the right set so the editor wizard and form renderer are kind-driven.
 */

const opts = (values: readonly string[]) =>
  values.map((v) => ({ value: v, label: humanize(v) }));

const ae = (
  key: string,
  label: string,
  values: readonly string[],
  help?: string
): FeatureMeta => ({ key, label, kind: 'enum', options: opts(values), help });

const atext = (
  key: string,
  label: string,
  placeholder?: string
): FeatureMeta => ({
  key,
  label,
  kind: 'text',
  placeholder,
});

/** Groups shared by every animal species. */
const SHARED_BASICS: FeatureGroup = {
  id: 'animal-basics',
  title: 'Basics',
  blurb: 'Size, age and frame. Steers the casting range for every other trait.',
  features: [
    ae('size', 'Size', ANIMAL_SIZES),
    ae('ageStage', 'Life stage', ANIMAL_AGE_STAGES),
    ae('sex', 'Sex', ANIMAL_SEXES),
    ae('build', 'Build', ANIMAL_BUILDS),
  ],
};

const SHARED_COLOR: FeatureGroup = {
  id: 'animal-color',
  title: 'Color & markings',
  blurb: 'Coat/feather/scale coloring. Leave unset to cast from the breed.',
  features: [
    ae('primaryColor', 'Primary color', COAT_COLORS),
    ae('secondaryColor', 'Secondary color', COAT_COLORS),
    ae('pattern', 'Pattern', COAT_PATTERNS),
    ae('eyeColor', 'Eye color', ANIMAL_EYE_COLORS),
  ],
};

const SHARED_STAGING: FeatureGroup = {
  id: 'animal-staging',
  title: 'Pose & styling',
  blurb:
    'How the image is staged (not identity) — also set by generation options.',
  features: [
    ae('pose', 'Pose', ANIMAL_POSES),
    ae('expression', 'Expression', ANIMAL_EXPRESSIONS),
    ae('accessory', 'Accessory', ANIMAL_ACCESSORIES),
  ],
};

const SHARED_DETAIL: FeatureGroup = {
  id: 'animal-detail',
  title: 'Detail',
  features: [
    atext('breedNote', 'Breed / variety', 'e.g. merle Australian Shepherd'),
    atext(
      'distinguishingMark',
      'Distinguishing mark',
      'e.g. white blaze, notched ear'
    ),
    atext('extraNotes', 'Extra notes', 'anything the menus do not cover'),
  ],
};

/** Species-specific anatomy groups (inserted between color and staging). */
const SPECIES_GROUPS: Partial<Record<AnimalSpecies, FeatureGroup[]>> = {
  dog: [
    {
      id: 'dog-coat',
      title: 'Coat',
      features: [
        ae('coatLength', 'Coat length', DOG_COAT_LENGTHS),
        ae('coatTexture', 'Coat texture', DOG_COAT_TEXTURES),
      ],
    },
    {
      id: 'dog-head',
      title: 'Head & ears',
      features: [
        ae('headShape', 'Head shape', DOG_HEAD_SHAPES),
        ae('muzzleLength', 'Muzzle length', DOG_MUZZLE_LENGTHS),
        ae('earCarriage', 'Ear carriage', DOG_EAR_CARRIAGES),
        ae('earSize', 'Ear size', DOG_EAR_SIZES),
      ],
    },
    {
      id: 'dog-body',
      title: 'Body & tail',
      features: [
        ae('legLength', 'Leg length', DOG_LEG_LENGTHS),
        ae('tailType', 'Tail', DOG_TAIL_TYPES),
        ae('markings', 'Markings', DOG_MARKINGS),
      ],
    },
  ],
};

/** The feature groups for a given character kind (human or a species). */
export function featureGroupsFor(kind: CharacterKind): FeatureGroup[] {
  if (!isAnimalKind(kind)) return FEATURE_GROUPS;
  return [
    SHARED_BASICS,
    SHARED_COLOR,
    ...(SPECIES_GROUPS[kind] ?? []),
    SHARED_STAGING,
    SHARED_DETAIL,
  ];
}

/** Species that have a full editor + casting implementation today. */
export const IMPLEMENTED_ANIMAL_SPECIES: AnimalSpecies[] = Object.keys(
  SPECIES_GROUPS
) as AnimalSpecies[];
