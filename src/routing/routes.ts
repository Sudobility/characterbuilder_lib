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

/**
 * The ordered PRIMARY navigation sections — the `/dashboard/:section` list on
 * web and the bottom-tab bar on native. This is the single source of truth so
 * both apps show the same destinations in the same order (web `ALL_SECTIONS`
 * and the native `AppNavigator` tabs both derive from it).
 *
 * `newCharacter` (`/new`) is deliberately NOT a section: creating a character is
 * an ACTION, reached by a "New character" button, never a primary nav tab. Apps
 * resolve `titleKey` through their own i18n and fall back to `defaultTitle`.
 * Apps may append their own extra sections (e.g. web-only workspaces / API
 * keys) after these shared ones.
 */
export type DashboardSectionId =
  'characters' | 'gallery' | 'history' | 'credits' | 'account';

export interface DashboardSection {
  id: DashboardSectionId;
  /** i18n key for the tab label / section title. */
  titleKey: string;
  /** English fallback used when the key is untranslated. */
  defaultTitle: string;
}

export const DASHBOARD_SECTIONS: readonly DashboardSection[] = [
  { id: 'characters', titleKey: 'tabs.characters', defaultTitle: 'Characters' },
  { id: 'gallery', titleKey: 'tabs.gallery', defaultTitle: 'Gallery' },
  { id: 'history', titleKey: 'tabs.history', defaultTitle: 'Job history' },
  { id: 'credits', titleKey: 'tabs.credits', defaultTitle: 'Credits' },
  { id: 'account', titleKey: 'tabs.account', defaultTitle: 'Account' },
] as const;
