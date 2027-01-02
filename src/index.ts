/**
 * @sudobility/characterbuilder_lib
 * Frontend business logic: the FaceSpec draft store, the form metadata that drives
 * the comprehensive editor, and the prompt composer re-export.
 */
export {
  composePrompt,
  composeAnimalPrompt,
  castFaceSpec,
  castAnimalSpec,
  isAnimalKind,
  buildDistributions,
  ageBandForYears,
  resolveAgeBand,
  type CastOptions,
  type CastResult,
} from '@sudobility/characterbuilder_types';
export * from './form/metadata';
export * from './form/animal-metadata';
export * from './stores/draft-store';
export * from './react';

// Routing contract (shared with the app's react-router adapter)
export * from './routing/routes';

// Ancestry taxonomy helpers (moved out of the UI's AncestryPicker)
export * from './ancestry';

// Trait-icon geometry (shared SVG source; UI packages inject their primitives)
export * from './trait-icons';

// Browser utilities (moved out of the UI — logic, not view)
export * from './utils/image';
export * from './utils/download';
export * from './utils/thumbnail';

// Generation panel logic (compose the client hooks; own no user-facing strings)
export * from './hooks/shared';
export * from './hooks/useStudio';
export * from './hooks/useVariation';
export * from './hooks/useFullBodySheet';

export * from './utils/lookalike';

export * from './head/faceSpecToForma';
export * from './head/useHeadDraft';

export * from './head/useHeadEdits';

export * from './head/hairstyles';

export * from './head/usePhotoHairstyle';
