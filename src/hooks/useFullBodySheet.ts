import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  isInsufficientCredits,
  queryKeys,
  useCharacterBuilderClient,
  useGenerate,
  useGeneration,
} from '@sudobility/characterbuilder_client';
import type {
  FaceSpec,
  GeneratedImage,
} from '@sudobility/characterbuilder_types';
import {
  blobToDownscaledDataUrl,
  fileToDownscaledDataUrl,
} from '../utils/image';
import type { GenerationErrorInfo, GenerationStatus } from './shared';

export const FULL_BODY_COUNTS = ['1', '2', '3', '4'] as const;
export const FULL_BODY_MAX_CLOTHING = 4;

export interface UseFullBodySheetArgs {
  sourceImageId: string;
  characterId: string;
  baseSpec: FaceSpec;
  /** When the source is already a full-body sheet: keep body+pose, change only clothing. */
  fromSheet?: boolean;
}

export interface UseFullBodySheetResult {
  /** Whether the source is already a full-body sheet (re-clothe) vs. a headshot. */
  fromSheet: boolean;
  instructions: string;
  setInstructions: (v: string) => void;
  count: string;
  setCount: (v: string) => void;
  counts: readonly string[];
  /** Optional clothing reference photos, as data URLs. */
  clothing: string[];
  maxClothing: number;
  addClothing: (files: FileList | null) => void;
  removeClothing: (index: number) => void;
  busy: boolean;
  status: GenerationStatus;
  count_n: number;
  images: GeneratedImage[];
  error: GenerationErrorInfo | null;
  generate: () => void;
}

/**
 * Business logic for the "Full-body character sheet" panel: build a full-length
 * front/side/back sheet of the same person as a headshot (or re-clothe an
 * existing sheet), conditioned on the source image. Composes the client's
 * generation hooks; the prose prompt it sends to the model is instruction text
 * (always English), never user-facing UI copy — the panel owns no strings.
 */
export function useFullBodySheet({
  sourceImageId,
  characterId,
  baseSpec,
  fromSheet = false,
}: UseFullBodySheetArgs): UseFullBodySheetResult {
  const client = useCharacterBuilderClient();
  const qc = useQueryClient();

  const [instructions, setInstructions] = useState('');
  const [count, setCount] = useState('1');
  const [clothing, setClothing] = useState<string[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<GenerationErrorInfo | null>(null);

  const addClothing = (files: FileList | null) => {
    if (!files?.length) return;
    const room = FULL_BODY_MAX_CLOTHING - clothing.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    void Promise.all(picked.map((f) => fileToDownscaledDataUrl(f, 1024))).then(
      (urls) =>
        setClothing((c) => [...c, ...urls].slice(0, FULL_BODY_MAX_CLOTHING))
    );
  };
  const removeClothing = (index: number) =>
    setClothing((c) => c.filter((_, j) => j !== index));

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

  const count_n = Number(count);

  const generate = () => {
    setError(null);
    setJobId(null);

    const launch = async () => {
      // Pass the headshot as a reference so the body shot is the same person.
      let referenceImage: string | undefined;
      try {
        const blob = await client.getImageBytes(sourceImageId);
        referenceImage = await blobToDownscaledDataUrl(blob);
      } catch {
        referenceImage = undefined; // best-effort; the spec still drives the face
      }

      const clothingText = instructions.trim();
      const base = fromSheet
        ? `A full-body character sheet of the same person as the FIRST reference ` +
          `image, keeping their face, body, proportions, pose and composition ` +
          `(full-length front, side and back views on a plain neutral background) ` +
          `EXACTLY the same — change ONLY the clothing.`
        : `A full-body character sheet of the same person as the FIRST reference ` +
          `image (their face and identity): full-length front, side and back views, ` +
          `standing in a neutral A-pose on a plain neutral background, consistent ` +
          `proportions and identity across all views.`;
      const description =
        base +
        (clothing.length
          ? ` Dress them in the clothing/outfit shown in the additional reference images.`
          : '') +
        (clothingText
          ? ` ${clothing.length ? 'Also: ' : 'Wearing: '}${clothingText}.`
          : '');

      generateMutation.mutate(
        {
          spec: baseSpec,
          characterId,
          ...(referenceImage ? { referenceImage } : {}),
          ...(clothing.length ? { referenceImages: clothing } : {}),
          description,
          params: {
            count: count_n,
            // Wide canvas so the front/side/back views sit side by side.
            size: 'landscape',
            shot: 'full-length',
            expression: 'neutral',
            artStyle: 'naturalistic',
            conformity: 0,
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

  const succeeded = job?.status === 'succeeded';
  useEffect(() => {
    if (succeeded) {
      qc.invalidateQueries({
        queryKey: queryKeys.characterImages(characterId),
      });
    }
  }, [succeeded, characterId, qc]);

  return {
    fromSheet,
    instructions,
    setInstructions,
    count,
    setCount,
    counts: FULL_BODY_COUNTS,
    clothing,
    maxClothing: FULL_BODY_MAX_CLOTHING,
    addClothing,
    removeClothing,
    busy,
    status,
    count_n,
    images: job?.images ?? [],
    error,
    generate,
  };
}
