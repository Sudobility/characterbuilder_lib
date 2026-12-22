import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  isInsufficientCredits,
  queryKeys,
  useCharacterBuilderClient,
  useGenerate,
  useGeneration,
} from '@sudobility/characterbuilder_client';
import {
  FACE_FEATURE_VALUES,
  type FaceSpec,
  type GeneratedImage,
  type GenerationParams,
} from '@sudobility/characterbuilder_types';
import { hairstylePreviewFile } from '../head/hairstyles';
import { blobToDownscaledDataUrl } from '../utils/image';
import type { GenerationErrorInfo, GenerationStatus } from './shared';

// Only traits a person can plausibly change without surgery — aging, grooming,
// makeup, tanning, a dye job. Bone structure (nose, eyes, jaw, face shape) is
// identity and is NOT offered, so a variation stays the same person. Labels are
// localized by the presentational layer from `labelKey`.
export const VARIATION_MUTABLE_FIELDS = [
  { key: 'hairLength', labelKey: 'variation.field.hairLength' },
  { key: 'hairStyle', labelKey: 'variation.field.hairStyle' },
  { key: 'hairTexture', labelKey: 'variation.field.hairTexture' },
  { key: 'hairColor', labelKey: 'variation.field.hairColor' },
  { key: 'hairDensity', labelKey: 'variation.field.hairDensity' },
  { key: 'greying', labelKey: 'variation.field.greying' },
  { key: 'facialHair', labelKey: 'variation.field.facialHair' },
  { key: 'facialHairDensity', labelKey: 'variation.field.facialHairDensity' },
  { key: 'skinTone', labelKey: 'variation.field.skinTone' },
  { key: 'build', labelKey: 'variation.field.build' },
] as const satisfies ReadonlyArray<{
  key: keyof typeof FACE_FEATURE_VALUES;
  labelKey: string;
}>;

export const VARIATION_COUNTS = ['1', '2', '3', '4'] as const;

// Up to this many years of age change we still pass the original photo as a
// reference (likeness stays locked). Beyond it, the reference is dropped so the
// age can actually move (the face then comes from the shared trait spec).
const AGE_REFERENCE_MAX_DELTA = 8;

export interface UseVariationArgs {
  sourceImageId: string;
  characterId: string;
  baseSpec: FaceSpec;
  /** The settings the source image was generated with; reused so the look carries over. */
  baseParams?: GenerationParams;
  hairstyleAssetBase?: string;
}

export interface VariationFieldChange {
  key: (typeof VARIATION_MUTABLE_FIELDS)[number]['key'];
  value: string;
}

/**
 * One fragment of the auto-suggested image note, as data the presentational
 * layer turns into a localized string (it owns no copy). An `age` part carries
 * the target age; a `trait` part carries the raw enum `value` plus the field's
 * `labelKey` so the UI can localize the trait name. Which changes become note
 * parts, and their order, live here so both platforms agree.
 */
export type VariationNotePart =
  | { kind: 'age'; age: number }
  | { kind: 'trait'; value: string; labelKey: string };

export interface UseVariationResult {
  /** The mutable-trait fields to render as selects, with their enum option values. */
  fields: ReadonlyArray<{
    key: (typeof VARIATION_MUTABLE_FIELDS)[number]['key'];
    labelKey: string;
    options: readonly string[];
    value: string;
  }>;
  setField: (key: string, value: string) => void;
  age: string;
  setAge: (v: string) => void;
  count: string;
  setCount: (v: string) => void;
  counts: readonly string[];
  additionalPrompt: string;
  setAdditionalPrompt: (v: string) => void;
  /** True when the requested age change is large enough that the photo reference is dropped. */
  bigAgeJump: boolean;
  /** Structured changes vs the base spec, for a localized "suggested note". */
  changedAge?: number;
  changedFields: VariationFieldChange[];
  /** The suggested image note as ordered, localizable parts (age then traits). */
  suggestedNoteParts: VariationNotePart[];
  busy: boolean;
  status: GenerationStatus;
  /** How many images the current count will produce. */
  count_n: number;
  /** Result images of the latest run (empty until it produces any). */
  images: GeneratedImage[];
  error: GenerationErrorInfo | null;
  /** Enqueue the variation with the current settings and the given (already-resolved) note. */
  generate: (imageNote: string) => void;
}

/**
 * Business logic for the "Generate variations" panel: seed mutable traits from
 * an existing image's spec, let the user change them, and enqueue a new headshot
 * of the same person conditioned on the original image. Composes the client's
 * generation hooks; owns no user-facing strings (the panel localizes them).
 */
export function useVariation({
  sourceImageId,
  characterId,
  baseSpec,
  baseParams,
  hairstyleAssetBase,
}: UseVariationArgs): UseVariationResult {
  const client = useCharacterBuilderClient();
  const qc = useQueryClient();

  const [age, setAge] = useState(
    typeof baseSpec.ageYears === 'number' ? String(baseSpec.ageYears) : ''
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const { key } of VARIATION_MUTABLE_FIELDS) {
      const v = baseSpec[key];
      if (typeof v === 'string') init[key] = v;
    }
    return init;
  });
  const [count, setCount] = useState('1');
  const [additionalPrompt, setAdditionalPrompt] = useState('');
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<GenerationErrorInfo | null>(null);

  const generateMutation = useGenerate();
  const { data: job } = useGeneration(jobId ?? undefined);
  const jobActive =
    !!jobId && job?.status !== 'succeeded' && job?.status !== 'failed';
  const busy = generateMutation.isPending || jobActive;

  const status: GenerationStatus = generateMutation.isPending
    ? 'enqueuing'
    : jobActive
      ? job?.status === 'running'
        ? 'running'
        : 'queued'
      : 'idle';

  const fields = useMemo(
    () =>
      VARIATION_MUTABLE_FIELDS.map(({ key, labelKey }) => ({
        key,
        labelKey,
        options: FACE_FEATURE_VALUES[key],
        value: fieldValues[key] ?? '',
      })),
    [fieldValues]
  );

  const setField = (key: string, value: string) =>
    setFieldValues((f) => ({ ...f, [key]: value }));

  const originalAge =
    typeof baseSpec.ageYears === 'number' ? baseSpec.ageYears : undefined;
  const parsedTargetAge =
    age.trim() && Number.isFinite(Number(age))
      ? Math.round(Number(age))
      : undefined;
  const bigAgeJump =
    originalAge != null &&
    parsedTargetAge != null &&
    Math.abs(parsedTargetAge - originalAge) > AGE_REFERENCE_MAX_DELTA;

  const changedAge =
    parsedTargetAge != null &&
    parsedTargetAge >= 1 &&
    parsedTargetAge <= 120 &&
    parsedTargetAge !== baseSpec.ageYears
      ? parsedTargetAge
      : undefined;
  const changedFields: VariationFieldChange[] =
    VARIATION_MUTABLE_FIELDS.flatMap(({ key }) => {
      const value = fieldValues[key];
      return value && value !== baseSpec[key] ? [{ key, value }] : [];
    });

  // The auto-suggested image note as localizable parts (the UI maps to strings).
  const suggestedNoteParts: VariationNotePart[] = [
    ...(changedAge != null ? [{ kind: 'age' as const, age: changedAge }] : []),
    ...changedFields.map(({ key, value }) => ({
      kind: 'trait' as const,
      value,
      labelKey: VARIATION_MUTABLE_FIELDS.find((f) => f.key === key)!.labelKey,
    })),
  ];

  const count_n = Number(count);

  const generate = (imageNote: string) => {
    setError(null);
    setJobId(null);

    const spec: FaceSpec = { ...baseSpec };
    const targetAge =
      age.trim() && Number.isFinite(Number(age))
        ? Math.min(120, Math.max(1, Math.round(Number(age))))
        : undefined;
    if (targetAge != null) spec.ageYears = targetAge;
    for (const { key } of VARIATION_MUTABLE_FIELDS) {
      const v = fieldValues[key];
      if (v) (spec as Record<string, unknown>)[key] = v;
    }

    const ageDelta =
      targetAge != null && originalAge != null
        ? Math.abs(targetAge - originalAge)
        : 0;
    // The reference photo anchors the ORIGINAL age, so a large age change fights
    // it. Keep the reference for small tweaks (locks likeness); drop it for a big
    // jump so the age can actually move — identity then rides on the shared spec.
    const useReference = ageDelta <= AGE_REFERENCE_MAX_DELTA;

    const launch = async () => {
      let referenceImage: string | undefined;
      if (useReference) {
        try {
          const blob = await client.getImageBytes(sourceImageId);
          referenceImage = await blobToDownscaledDataUrl(blob);
        } catch {
          referenceImage = undefined; // best-effort; spec still drives the face
        }
      }

      // Direction-of-age cue for the model (prompt text, never shown to users).
      let description: string | undefined;
      if (
        targetAge != null &&
        originalAge != null &&
        targetAge !== originalAge
      ) {
        const dir = targetAge > originalAge ? 'older' : 'younger';
        description = useReference
          ? `This is the same person shown in the reference image, where they are about ${originalAge} years old. Re-render them ${dir}, at ${targetAge} years old, keeping their identity and bone structure; age the face naturally (skin, wrinkles, hair).`
          : `A naturalistic portrait of the same person at ${targetAge} years old (${dir} than their original age of ${originalAge}). Keep their identity and facial bone structure; only age-appropriate changes to skin and hair.`;
      }
      const combinedDescription = [description, additionalPrompt.trim()]
        .filter(Boolean)
        .join(' ');

      const {
        preservePhotoHairstyle: _preservePhotoHairstyle,
        headModel: _headModel,
        lookalikeLevel,
        requestedHairstyle,
        ...sourceParams
      } = baseParams ?? {};
      const changedHairstyle =
        fieldValues.hairStyle && fieldValues.hairStyle !== baseSpec.hairStyle;
      const hairstyle = changedHairstyle ? spec.hairStyle : requestedHairstyle;
      if (changedHairstyle) delete spec.hairStyleDetails;
      const hairstylePreviewUrl =
        hairstyle && hairstyleAssetBase
          ? new URL(
              `hairstyles/${hairstylePreviewFile(hairstyle, spec.sex)}`,
              hairstyleAssetBase
            ).href
          : undefined;

      generateMutation.mutate(
        {
          spec,
          characterId,
          hairstylePreviewUrl,
          ...(referenceImage ? { referenceImage } : {}),
          ...(combinedDescription ? { description: combinedDescription } : {}),
          ...(imageNote.trim() ? { imageNote: imageNote.trim() } : {}),
          // Reuse all of the source image's original settings; only count varies.
          params: {
            ...(baseParams
              ? sourceParams
              : {
                  size: 'portrait',
                  shot: 'headshot',
                  expression: 'neutral',
                  artStyle: 'naturalistic',
                  conformity: 0,
                }),
            ...(referenceImage && lookalikeLevel ? { lookalikeLevel } : {}),
            ...(hairstyle ? { requestedHairstyle: hairstyle } : {}),
            count: count_n,
          },
        },
        {
          onSuccess: (g) => setJobId(g.id),
          onError: (e) =>
            setError(
              isInsufficientCredits(e)
                ? {
                    kind: 'insufficient',
                    required: e.required,
                    balance: e.balance,
                  }
                : {
                    kind: 'error',
                    message:
                      e instanceof Error ? e.message : 'Generation failed',
                  }
            ),
        }
      );
    };
    void launch();
  };

  // When a run finishes, refresh the character's headshot grid.
  const succeeded = job?.status === 'succeeded';
  useEffect(() => {
    if (succeeded) {
      qc.invalidateQueries({
        queryKey: queryKeys.characterImages(characterId),
      });
    }
  }, [succeeded, characterId, qc]);

  return {
    fields,
    setField,
    age,
    setAge,
    count,
    setCount,
    counts: VARIATION_COUNTS,
    additionalPrompt,
    setAdditionalPrompt,
    bigAgeJump,
    changedAge,
    changedFields,
    suggestedNoteParts,
    busy,
    status,
    count_n,
    images: job?.images ?? [],
    error,
    generate,
  };
}
