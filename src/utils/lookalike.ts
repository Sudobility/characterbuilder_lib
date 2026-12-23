import {
  LOOKALIKE_PROFILES,
  LOOKALIKE_PROMPT_START,
  type LookalikeLevel,
  type HairStyle,
} from '@sudobility/characterbuilder_types';
import type { FeatureGroup } from '../form/metadata';

const HUMAN_POSE_AND_CLOTHING =
  'Pose the subject straight on with their head upright, eyes looking at the eye-level camera, and shoulders square to the camera. Dress the subject in a plain, solid neutral-gray crew-neck shirt without stripes, patterns or logos. Use this pose and shirt even if the reference photo or earlier prompt describes something different. Keep the reference hairstyle unless my description or explicit edits request a change.';

function photoPresentation(sex: unknown): string {
  switch (sex) {
    case 'male':
      return 'masculine';
    case 'female':
      return 'feminine';
    case 'androgynous':
      return 'androgynous';
    default:
      return '';
  }
}

export function lookalikeCues(
  animal: boolean,
  photoTraits: Record<string, unknown>,
  includeHairstyle = true
): string[] {
  const keys = animal
    ? [
        'primaryColor',
        'coatTexture',
        'coatLength',
        'headShape',
        'eyeColor',
        'size',
        'animalName',
      ]
    : [
        'faceShape',
        'hairColor',
        'hairTexture',
        'eyeShape',
        'skinTone',
        'noseSize',
        'hairLength',
        'ageBand',
      ];
  return keys
    .filter((key) => includeHairstyle || !key.startsWith('hair'))
    .flatMap((key) => {
      const value = photoTraits[key];
      if (typeof value !== 'string' || !value.trim()) return [];
      const label = key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
      return [`${label} = ${value.trim().replaceAll('-', ' ')}`];
    })
    .slice(0, 2);
}

export function lookalikeAttributeEdits(
  groups: readonly FeatureGroup[],
  traits: Record<string, unknown>,
  specifiedAttributes: ReadonlySet<string>
): string[] {
  const edits: string[] = [];
  const fields = new Map(
    groups.flatMap(({ title, features }) =>
      features.map((feature) => [feature.key, { title, feature }] as const)
    )
  );
  for (const key of specifiedAttributes) {
    const value = traits[key];
    if (
      value == null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    )
      continue;

    const field = fields.get(key);
    const formatted = (Array.isArray(value) ? value : [value])
      .map(
        (item) =>
          field?.feature.options?.find((option) => option.value === item)
            ?.label ?? String(item)
      )
      .join(', ');
    const label = field
      ? `${field.title} / ${field.feature.label}`
      : key.replace(/([a-z])([A-Z])/g, '$1 $2');
    const unit = field?.feature.unit ? ` ${field.feature.unit}` : '';
    const detail =
      key === 'browThickness' && value === 'thin'
        ? ' (both eyebrows have a visibly narrow top-to-bottom silhouette along the arch and tail)'
        : '';
    edits.push(`${label} = ${formatted}${unit}${detail}`);
  }
  return edits;
}

export function lookalikePrompt(
  level: LookalikeLevel,
  animal: boolean,
  description = '',
  edits: readonly string[] = [],
  cues: readonly string[] = [],
  photoSex?: unknown
): string {
  const presentation = animal ? '' : photoPresentation(photoSex);
  const overrides =
    edits.length > 0
      ? `Explicit attribute overrides. Apply every listed value in the same image. Each listed value takes precedence over the photo and conflicting prose.\n${edits.join('\n')}`
      : '';
  return [
    LOOKALIKE_PROMPT_START,
    `Look-alike level: ${level}. ${LOOKALIKE_PROFILES[level].direction}`,
    presentation
      ? `Reference presentation: ${presentation}. Use this presentation unless my description or explicit edits request a different one.`
      : '',
    cues.length > 0 ? `Broad cues from the photo\n${cues.join('\n')}` : '',
    animal ? '' : HUMAN_POSE_AND_CLOTHING,
    description ? `My description\n${description}` : '',
    overrides,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** Reference choices shared by the web and native portrait flows. */
export function portraitPhotoInput({
  photo,
  photoTraits,
  lookalikeLevel,
  animal,
  description,
  groups,
  traits,
  specifiedAttributes,
  preservePhotoHairstyle,
  requestedHairstyle,
  approvedHead,
}: {
  photo: string | null;
  photoTraits: Record<string, unknown>;
  lookalikeLevel: LookalikeLevel | null;
  animal: boolean;
  description: string;
  groups: readonly FeatureGroup[];
  traits: Record<string, unknown>;
  specifiedAttributes: ReadonlySet<string>;
  preservePhotoHairstyle: boolean;
  requestedHairstyle?: HairStyle;
  approvedHead?: string;
}) {
  const level = photo ? lookalikeLevel : null;
  const preserveHair = !!photo && preservePhotoHairstyle;
  const edits = new Set(specifiedAttributes);
  if (requestedHairstyle) edits.add('hairStyle');

  return {
    description:
      level && !approvedHead
        ? lookalikePrompt(
            level,
            animal,
            description,
            lookalikeAttributeEdits(groups, traits, edits),
            lookalikeCues(animal, photoTraits, !requestedHairstyle),
            photoTraits.sex
          )
        : description,
    ...(approvedHead ? { approvedHead } : {}),
    ...(photo && (level || preserveHair) ? { referenceImage: photo } : {}),
    params: {
      ...(level ? { lookalikeLevel: level } : {}),
      ...(preserveHair ? { preservePhotoHairstyle: true as const } : {}),
      ...(requestedHairstyle ? { requestedHairstyle } : {}),
    },
  };
}
