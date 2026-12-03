/**
 * The shared CharacterBuilder route registry, owned by the business-logic
 * library (mirrors `sudojo_lib/src/routing/routes.ts`).
 *
 * The shared UI (`@sudobility/characterbuilder_ui`) navigates by route NAME
 * through the {@link Navigator} contract — `useNavigator().go('portrait', {
 * imageId })` — and never imports react-router. The app binds a concrete
 * `Navigator` (its react-router adapter over the current `/:lang`) to this
 * registry.
 *
 * Paths carry NO `/:lang` prefix — URL localization is an app concern; the app
 * prepends the active language when it builds a URL from `build()`. App-only
 * screens (marketing/content pages like docs, tutorials, legal, login) are not
 * listed here; the app extends this registry with them via `extendRoutes` and
 * navigates them through its own router.
 */
import { defineRoutes, route, type Navigator } from '@sudobility/routing';

export const characterBuilderRoutes = defineRoutes({
  /** Landing / index. */
  home: route('/'),
  /** Signed-in master/detail hub; `section` ∈ characters|gallery|history|credits|account. */
  dashboard: route<{ section: string }>('/dashboard/:section'),
  /** Prompt-first simple generator. */
  newCharacter: route('/new'),
  /** Full FaceSpec trait editor. */
  advancedEditor: route('/advanced'),
  /** A saved character's detail page. */
  characterDetail: route<{ id: string }>('/characters/:id'),
  /** The full-image screen for a single generated image. */
  portrait: route<{ imageId: string }>('/portrait/:imageId'),
  /** Sheet studio (no character selected yet). */
  sheets: route('/sheets'),
  /** Sheet studio for a specific character. */
  characterSheets: route<{ characterId: string }>('/sheets/:characterId'),
});

/** The shared route map type — what `useNavigator().go(name, params)` checks against. */
export type CharacterBuilderRoutes = typeof characterBuilderRoutes.routes;

/** The navigation contract shared UI depends on, typed over the shared routes. */
export type CharacterBuilderNavigator = Navigator<CharacterBuilderRoutes>;
