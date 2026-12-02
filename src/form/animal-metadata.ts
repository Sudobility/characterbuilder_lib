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
  CAT_COAT_LENGTHS,
  CAT_EAR_TYPES,
  CAT_FACE_SHAPES,
  CAT_TAIL_TYPES,
  RODENT_COAT_TYPES,
  RODENT_EAR_SIZES,
  RODENT_TAIL_TYPES,
  BIRD_COLORS,
  BIRD_PATTERNS,
  BIRD_BODY_TYPES,
  BIRD_BEAK_SHAPES,
  BIRD_CRESTS,
  BIRD_TAIL_SHAPES,
  SNAKE_COLORS,
  SNAKE_PATTERNS,
  SNAKE_BODY_LENGTHS,
  SNAKE_GIRTHS,
  SNAKE_HEAD_SHAPES,
  SNAKE_SCALE_TEXTURES,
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

/**
 * The identity group for the open-ended `other` animal: the user names the
 * animal and describes it in free text. Everything else (size, color, staging)
 * reuses the shared animal groups.
 */
const OTHER_IDENTITY: FeatureGroup = {
  id: 'other-identity',
  title: 'Animal',
  blurb: 'Name the animal and describe how it looks — the rest is optional.',
  features: [
    atext('animalName', 'Animal', 'e.g. axolotl, red panda, octopus'),
    atext('description', 'Description', 'what this animal looks like'),
  ],
};

/** Detail group for `other` — no breed/variety field (it has no breeds). */
const OTHER_DETAIL: FeatureGroup = {
  id: 'other-detail',
  title: 'Detail',
  features: [
    atext(
      'distinguishingMark',
      'Distinguishing mark',
      'e.g. a torn fin, a white patch'
    ),
    atext('extraNotes', 'Extra notes', 'anything the menus do not cover'),
  ],
};

/**
 * Species that need their OWN color vocabulary (feathers/scales come in colors
 * the mammal palette lacks). Used by {@link featureGroupsFor} in place of the
 * shared color group so the editor dropdowns match the species' spec schema.
 */
const SPECIES_COLOR_GROUPS: Partial<Record<AnimalSpecies, FeatureGroup>> = {
  bird: {
    id: 'bird-color',
    title: 'Plumage & color',
    blurb: 'Feather coloring. Leave unset to cast from the kind of bird.',
    features: [
      ae('primaryColor', 'Primary color', BIRD_COLORS),
      ae('secondaryColor', 'Secondary color', BIRD_COLORS),
      ae('pattern', 'Pattern', BIRD_PATTERNS),
      ae('eyeColor', 'Eye color', ANIMAL_EYE_COLORS),
    ],
  },
  snake: {
    id: 'snake-color',
    title: 'Scales & color',
    blurb: 'Scale coloring. Leave unset to cast from the kind of snake.',
    features: [
      ae('primaryColor', 'Primary color', SNAKE_COLORS),
      ae('secondaryColor', 'Secondary color', SNAKE_COLORS),
      ae('pattern', 'Pattern', SNAKE_PATTERNS),
      ae('eyeColor', 'Eye color', ANIMAL_EYE_COLORS),
    ],
  },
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
  cat: [
    {
      id: 'cat-anatomy',
      title: 'Coat & features',
      features: [
        ae('coatLength', 'Coat length', CAT_COAT_LENGTHS),
        ae('faceShape', 'Face shape', CAT_FACE_SHAPES),
        ae('earType', 'Ears', CAT_EAR_TYPES),
        ae('tailType', 'Tail', CAT_TAIL_TYPES),
      ],
    },
  ],
  mouse: [
    {
      id: 'mouse-anatomy',
      title: 'Coat & features',
      features: [
        ae('coatType', 'Coat type', RODENT_COAT_TYPES),
        ae('earSize', 'Ear size', RODENT_EAR_SIZES),
        ae('tailType', 'Tail', RODENT_TAIL_TYPES),
      ],
    },
  ],
  rat: [
    {
      id: 'rat-anatomy',
      title: 'Coat & features',
      features: [
        ae('coatType', 'Coat type', RODENT_COAT_TYPES),
        ae('earSize', 'Ear size', RODENT_EAR_SIZES),
        ae('tailType', 'Tail', RODENT_TAIL_TYPES),
      ],
    },
  ],
  bird: [
    {
      id: 'bird-anatomy',
      title: 'Build & features',
      features: [
        ae('bodyType', 'Body type', BIRD_BODY_TYPES),
        ae('beakShape', 'Beak', BIRD_BEAK_SHAPES),
        ae('crest', 'Crest', BIRD_CRESTS),
        ae('tailShape', 'Tail', BIRD_TAIL_SHAPES),
      ],
    },
  ],
  snake: [
    {
      id: 'snake-anatomy',
      title: 'Body & features',
      features: [
        ae('bodyLength', 'Body length', SNAKE_BODY_LENGTHS),
        ae('girth', 'Girth', SNAKE_GIRTHS),
        ae('headShape', 'Head shape', SNAKE_HEAD_SHAPES),
        ae('scaleTexture', 'Scales', SNAKE_SCALE_TEXTURES),
      ],
    },
  ],
};

/** The feature groups for a given character kind (human or a species). */
export function featureGroupsFor(kind: CharacterKind): FeatureGroup[] {
  if (!isAnimalKind(kind)) return FEATURE_GROUPS;
  // The open-ended `other` animal leads with its name + description and has no
  // species anatomy or breed field.
  if (kind === 'other')
    return [
      OTHER_IDENTITY,
      SHARED_BASICS,
      SHARED_COLOR,
      SHARED_STAGING,
      OTHER_DETAIL,
    ];
  return [
    SHARED_BASICS,
    SPECIES_COLOR_GROUPS[kind] ?? SHARED_COLOR,
    ...(SPECIES_GROUPS[kind] ?? []),
    SHARED_STAGING,
    SHARED_DETAIL,
  ];
}

/**
 * Animals that have a full editor + casting implementation today: the rich
 * per-species specs plus the open-ended `other` category (always available).
 */
export const IMPLEMENTED_ANIMAL_SPECIES: AnimalSpecies[] = [
  ...(Object.keys(SPECIES_GROUPS) as AnimalSpecies[]),
  'other',
];
