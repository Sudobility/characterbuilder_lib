/**
 * Structured outcome of a generation attempt, so the presentational layer can
 * render a localized message without this logic layer owning any strings.
 */
export type GenerationErrorInfo =
  | { kind: 'insufficient'; required?: number; balance?: number }
  | { kind: 'error'; message: string };

/** Progress of an enqueued generation job, for a (localized) button label. */
export type GenerationStatus = 'idle' | 'enqueuing' | 'queued' | 'running';
