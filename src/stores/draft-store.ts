import { createStore, type StoreApi } from 'zustand/vanilla';
import {
  applyFemaleFacialHairRule,
  composeAnimalPrompt,
  composePrompt,
  isAnimalKind,
  type AnimalSpecies,
  type Character,
  type CharacterKind,
  type CharacterSpec,
  type FaceSpec,
  type GenerationParams,
} from '@sudobility/characterbuilder_types';
import { featureGroupsFor } from '../form/animal-metadata';

export interface DraftMeta {
  name: string;
  role: string;
  notes: string;
}

export interface DraftState {
  /** The character being edited, or null for an unsaved draft. */
  characterId: string | null;
  /** The kind being edited: 'human' (FaceSpec) or an animal species. */
  kind: CharacterKind;
  meta: DraftMeta;
  spec: CharacterSpec;
  params: Partial<GenerationParams>;
  past: CharacterSpec[];
  future: CharacterSpec[];
  dirty: boolean;

  setMeta(patch: Partial<DraftMeta>): void;
  /** Switch the character kind; clears the spec (the vocabulary changes). */
  setKind(kind: CharacterKind): void;
  /** Set or clear one feature (pass undefined to clear). */
  setFeature(key: string, value: unknown): void;
  /** Merge a partial spec over the current one (e.g. AI-inferred traits), as one undo step. */
  mergeSpec(patch: Record<string, unknown>): void;
  setParams(patch: Partial<GenerationParams>): void;
  load(character: Character): void;
  reset(): void;
  undo(): void;
  redo(): void;
  /** Fill every unset single-choice feature with a random option (casting variety). */
  randomizeMissing(): void;
  /** The prompt the current spec + params compose to (local preview). */
  prompt(): string;
}

const EMPTY_META: DraftMeta = { name: '', role: '', notes: '' };
/** Default generation params for a fresh draft. Look 7 (conformity 0.7). */
const DEFAULT_PARAMS: Partial<GenerationParams> = {
  conformity: 0.7,
  artStyle: 'naturalistic',
};

// A visual estimate and its precise measurement are alternative inputs.
const lipMeasurements: Record<string, readonly string[]> = {
  mouthWidth: ['mouthWidthMm'],
  philtrumLength: ['philtrumLengthMm'],
  lipRatio: ['upperVermilionHeightMm', 'lowerVermilionHeightMm'],
  vermilionHeight: ['upperVermilionHeightMm', 'lowerVermilionHeightMm'],
};

function preferMeasuredLips(spec: FaceSpec): FaceSpec {
  const next = { ...spec } as Record<string, unknown>;
  for (const [category, measurements] of Object.entries(lipMeasurements)) {
    if (measurements.some((key) => next[key] != null)) delete next[category];
  }
  return next as FaceSpec;
}

export type DraftStore = StoreApi<DraftState>;

export function createDraftStore(initial?: Partial<DraftState>): DraftStore {
  return createStore<DraftState>((set, get) => ({
    characterId: null,
    kind: 'human',
    meta: EMPTY_META,
    spec: {},
    params: { ...DEFAULT_PARAMS },
    past: [],
    future: [],
    dirty: false,
    ...initial,

    setMeta(patch) {
      set((s) => ({ meta: { ...s.meta, ...patch }, dirty: true }));
    },

    setKind(kind) {
      // The trait vocabulary differs per kind, so switching clears the spec.
      set((s) => ({
        kind,
        spec: {},
        past: [...s.past, s.spec],
        future: [],
        dirty: true,
      }));
    },

    setFeature(key, value) {
      set((s) => {
        const next: Record<string, unknown> = {
          ...(s.spec as Record<string, unknown>),
        };
        if (value === undefined) delete next[key];
        else next[key] = value;
        if (key === 'hairStyle') delete next.hairStyleDetails;
        let spec: CharacterSpec;
        if (s.kind === 'human') {
          if (value !== undefined) {
            for (const measurement of lipMeasurements[key] ?? [])
              delete next[measurement];
            for (const [category, measurements] of Object.entries(
              lipMeasurements
            )) {
              if (measurements.includes(key)) delete next[category];
            }
          }
          spec = applyFemaleFacialHairRule(next as FaceSpec);
        } else {
          spec = next as CharacterSpec;
        }
        return { spec, past: [...s.past, s.spec], future: [], dirty: true };
      });
    },

    mergeSpec(patch) {
      set((s) => {
        // Drop undefined so a cleared trait in the patch never erases an existing one.
        const clean = Object.fromEntries(
          Object.entries(patch).filter(([, v]) => v !== undefined)
        );
        const merged = {
          ...(s.spec as Record<string, unknown>),
          ...clean,
        };
        const spec: CharacterSpec =
          s.kind === 'human'
            ? applyFemaleFacialHairRule(preferMeasuredLips(merged as FaceSpec))
            : (merged as CharacterSpec);
        return {
          spec,
          past: [...s.past, s.spec],
          future: [],
          dirty: true,
        };
      });
    },

    setParams(patch) {
      set((s) => ({ params: { ...s.params, ...patch } }));
    },

    load(character) {
      const kind = character.kind ?? 'human';
      set({
        characterId: character.id,
        kind,
        meta: {
          name: character.name ?? '',
          role: character.role ?? '',
          notes: character.notes ?? '',
        },
        spec:
          kind === 'human'
            ? preferMeasuredLips(character.spec as FaceSpec)
            : character.spec,
        past: [],
        future: [],
        dirty: false,
      });
    },

    reset() {
      // Keep the current kind; a fresh draft of the same kind.
      set((s) => ({
        characterId: null,
        kind: s.kind,
        meta: EMPTY_META,
        spec: {},
        params: { ...DEFAULT_PARAMS },
        past: [],
        future: [],
        dirty: false,
      }));
    },

    undo() {
      set((s) => {
        if (s.past.length === 0) return s;
        const previous = s.past[s.past.length - 1]!;
        return {
          spec: previous,
          past: s.past.slice(0, -1),
          future: [s.spec, ...s.future],
          dirty: true,
        };
      });
    },

    redo() {
      set((s) => {
        if (s.future.length === 0) return s;
        const next = s.future[0]!;
        return {
          spec: next,
          past: [...s.past, s.spec],
          future: s.future.slice(1),
          dirty: true,
        };
      });
    },

    randomizeMissing() {
      set((s) => {
        const spec: Record<string, unknown> = {
          ...(s.spec as Record<string, unknown>),
        };
        const enumFeatures = featureGroupsFor(s.kind)
          .flatMap((g) => g.features)
          .filter((f) => f.kind === 'enum' && f.options);
        for (const f of enumFeatures) {
          if (spec[f.key] !== undefined) continue;
          if (
            s.kind === 'human' &&
            lipMeasurements[f.key]?.some((key) => spec[key] != null)
          )
            continue;
          const options = f.options!;
          const pick = options[Math.floor(Math.random() * options.length)]!;
          spec[f.key] = pick.value;
        }
        return {
          spec: spec as CharacterSpec,
          past: [...s.past, s.spec],
          future: [],
          dirty: true,
        };
      });
    },

    prompt() {
      const s = get();
      if (isAnimalKind(s.kind)) {
        return composeAnimalPrompt(
          s.kind as AnimalSpecies,
          s.spec as Record<string, unknown>,
          { pose: s.params.shot, expression: s.params.expression }
        );
      }
      return composePrompt(s.spec as FaceSpec, s.params);
    },
  }));
}
