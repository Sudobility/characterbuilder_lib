import { useMemo, useState } from 'react';
import {
  castFaceSpec,
  type Demographics,
  type FaceSpec,
} from '@sudobility/characterbuilder_types';

interface HeadDraftInput {
  spec: FaceSpec;
  demographics: Demographics;
  conformity: number | undefined;
}

/** Resolve a reproducible head and invalidate its approval when its inputs change. */
export function useHeadDraft(input: HeadDraftInput | undefined) {
  const [seed] = useState(() => Math.floor(Math.random() * 0x100000000));
  const [approval, setApproval] = useState<{ key: string; render: string }>();
  const key = input ? JSON.stringify(input) : undefined;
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

  return {
    previewSpec: prepared?.resolved,
    persistedSpec: prepared?.draft,
    approvedReference:
      key && approval?.key === key ? approval.render : undefined,
    approve(render: string) {
      if (key) setApproval({ key, render });
    },
  };
}
