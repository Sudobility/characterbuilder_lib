import { useState } from 'react';
import type {
  FaceSpec,
  FormaHead,
  HairStyle,
} from '@sudobility/characterbuilder_types';

/** Manual hair selection takes precedence over traits inferred from text or a photo. */
export function useHeadEdits() {
  const [selection, setSelection] = useState<{ style?: HairStyle }>();
  const [settings, setSettings] = useState<FormaHead>();

  return {
    selectHairstyle(style: HairStyle | undefined) {
      setSelection({ style });
      setSettings((current) => current && { ...current, groom: undefined });
    },
    setSettings,
    apply(spec: FaceSpec): FaceSpec {
      if (!selection && !settings) return spec;
      const updated = { ...spec };
      if (selection) {
        delete updated.hairStyleDetails;
        if (selection.style) updated.hairStyle = selection.style;
        else delete updated.hairStyle;
      }
      if (settings) updated.head3d = settings;
      return updated;
    },
    reset() {
      setSelection(undefined);
      setSettings(undefined);
    },
  };
}
