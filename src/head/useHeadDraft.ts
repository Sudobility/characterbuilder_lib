import { useMemo, useState } from 'react';
import {
  applyFemaleFacialHairRule,
  castFaceSpec,
  type Demographics,
  type FaceSpec,
} from '@sudobility/characterbuilder_types';

interface HeadDraftInput {
  spec: FaceSpec;
  demographics: Demographics;
  conformity: number | undefined;
}

const HAIRSTYLE_KEYS = [
  'hairStyle',
  'hairStyleDetails',
  'hairColor',
  'hairLength',
  'hairTexture',
  'hairDensity',
  'strandThickness',
  'hairline',
  'balding',
  'greying',
] as const;

function approvalKey(input: HeadDraftInput) {
  const face = { ...applyFemaleFacialHairRule(input.spec) };
  for (const key of HAIRSTYLE_KEYS) delete face[key];
  return JSON.stringify({ ...input, spec: face });
}

/** Resolve a reproducible head and invalidate approval when its facial inputs change. */
export function useHeadDraft(input: HeadDraftInput | undefined) {
  const [seed] = useState(() => Math.floor(Math.random() * 0x100000000));
  const [approval, setApproval] = useState<{
    key: string;
    render: string;
    draft: FaceSpec;
    resolved: FaceSpec;
  }>();
  const key = input ? JSON.stringify(input) : undefined;
  const faceKey = input && approvalKey(input);
  const prepared = useMemo(() => {
    if (!key) return undefined;
    const { spec, demographics, conformity } = JSON.parse(
      key
    ) as HeadDraftInput;
    const head3d = {
      version: '7.8.0' as const,
      values: {},
      ...spec.head3d,
      seed: spec.head3d?.seed ?? seed,
    };
    return {
      draft: { ...spec, head3d },
      resolved: castFaceSpec({ ...spec, head3d }, demographics, {
        seed: head3d.seed,
        conformity,
      }).spec,
    };
  }, [key, seed]);
  const accepted = faceKey && approval?.key === faceKey ? approval : undefined;
  // Use the actual approved facial cast. Recasting after a hair edit can change
  // unrelated traits even with the same seed because the caster skips set fields.
  const generationSpec =
    accepted && input ? { ...accepted.resolved } : undefined;
  if (generationSpec && accepted && input) {
    for (const key of HAIRSTYLE_KEYS) {
      if (input.spec[key] !== accepted.draft[key]) {
        Object.assign(generationSpec, { [key]: input.spec[key] });
      }
    }
  }

  return {
    previewSpec: prepared?.resolved,
    persistedSpec: prepared?.draft,
    generationSpec,
    approvedReference: accepted?.render,
    skip() {
      setApproval(undefined);
    },
    approve(render: string) {
      if (faceKey && prepared)
        setApproval({ key: faceKey, render, ...prepared });
    },
  };
}
