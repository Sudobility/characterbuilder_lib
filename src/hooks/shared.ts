/**
 * Structured outcome of a generation attempt, so the presentational layer can
 * render a localized message without this logic layer owning any strings.
 */
export type GenerationErrorInfo =
  | { kind: 'insufficient'; required?: number; balance?: number }
  | { kind: 'error'; message: string };

/** Progress of an enqueued generation job, for a (localized) button label. */
export type GenerationStatus = 'idle' | 'enqueuing' | 'queued' | 'running';

/**
 * A string the presentational layer must render, described WITHOUT owning any
 * copy: either a localization `key` (+ interpolation `params`) the UI resolves
 * through its `localize` callback, or an already-resolved `text` (e.g. a raw
 * error message from the server, which has no translation key).
 *
 * Both UI packages share a one-line resolver, e.g.
 * `(t) => 'text' in t ? t.text : localize(t.key, t.params)`.
 */
export type LocalizedText =
  { key: string; params?: Record<string, string | number> } | { text: string };

/** Title-case a hyphenated enum value for display, e.g. `light-brown` → `Light Brown`. */
export function titleCase(v: string): string {
  return v.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

/**
 * The generate-button label for a generation panel, as a {@link LocalizedText}
 * descriptor. `prefix` is the panel's i18n namespace (`'variation'`,
 * `'fullBody'`, …); `count` is how many images the current settings will make.
 * Shared by every generation panel on every platform so the status→label state
 * machine lives in one place.
 */
export function generationStatusLabel(
  status: GenerationStatus,
  prefix: string,
  count: number
): LocalizedText {
  switch (status) {
    case 'enqueuing':
      return { key: `${prefix}.status.enqueuing` };
    case 'running':
      return { key: `${prefix}.status.rendering` };
    case 'queued':
      return { key: `${prefix}.status.queued` };
    default:
      return { key: `${prefix}.generate`, params: { count } };
  }
}

/**
 * The error line for a generation panel as a {@link LocalizedText} descriptor,
 * or `null` when there is no error. An insufficient-credits error becomes a
 * localization key with `required`/`balance` params; any other error carries
 * its raw server `message` as already-resolved `text`.
 */
export function generationErrorLabel(
  error: GenerationErrorInfo | null,
  prefix: string
): LocalizedText | null {
  if (error == null) return null;
  if (error.kind === 'insufficient')
    return {
      key: `${prefix}.error.insufficient`,
      params: { required: error.required ?? 0, balance: error.balance ?? 0 },
    };
  return { text: error.message };
}
