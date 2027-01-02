import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  useCharacterBuilderClient,
  queryKeys,
} from '@sudobility/characterbuilder_client';
import {
  studioCost,
  type StudioAction,
  type StudioEntry,
  type StudioJob,
  type Character,
} from '@sudobility/characterbuilder_types';

export function reorder<T>(items: T[], from: number, to: number) {
  const next = items.slice();
  if (from >= 0 && from < items.length)
    next.splice(
      Math.max(0, Math.min(items.length - 1, to)),
      0,
      ...next.splice(from, 1)
    );
  return next;
}
export function useStudio() {
  const client = useCharacterBuilderClient(),
    qc = useQueryClient();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState('');
  const lock = useRef(false);
  const state = useQuery({
    queryKey: ['studio', ...client.studioScope],
    queryFn: () => client.studioList(),
    refetchInterval: (q) =>
      q.state.data?.jobs.some((j) => ['running', 'pending'].includes(j.state))
        ? 2500
        : false,
  });
  const people = useQuery({
    queryKey: [...queryKeys.characterLists(), 'studio', ...client.studioScope],
    queryFn: async () => {
      let cursor: string | undefined;
      const all: Character[] = [];
      do {
        const page = await client.listCharacters({ limit: 200, cursor });
        all.push(...(page.data ?? []));
        cursor = page.pagination?.nextCursor ?? undefined;
      } while (cursor);
      return all.filter((c) => c.name);
    },
  });
  const entries = state.data?.entries ?? [];
  const jobs = state.data?.jobs ?? [];
  const find = (id?: string) => entries.find((e) => e.id === id);
  const [last, setLast] = useState<StudioEntry>();
  async function run(
    action: StudioAction | StudioAction[],
    onDone?: (e: StudioEntry) => void
  ) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    const actions = Array.isArray(action) ? action : [action];
    let failed = 0,
      reason = '';
    try {
      // Submit all items before waiting on image generation. Accepted jobs continue
      // on the server if the studio is closed during a long batch.
      const submitted: StudioJob[] = [];
      for (const [i, a] of actions.entries()) {
        setMessage('Submitting ' + (i + 1) + ' / ' + actions.length);
        try {
          submitted.push(await client.studioSubmit(a));
        } catch (err) {
          reason = (err as Error).message;
          failed += actions.length - i;
          break;
        }
      }
      for (const [i, initial] of submitted.entries()) {
        try {
          let job = initial;
          while (job.state === 'running' || job.state === 'pending') {
            setMessage(
              (actions.length > 1
                ? i + 1 + ' / ' + actions.length + ' · '
                : '') +
                job.action +
                ' · ' +
                job.state +
                ' · ' +
                job.completed +
                ' completed'
            );
            await new Promise((r) => setTimeout(r, job.cost ? 1400 : 350));
            job = await client.studioJob(job.id);
          }
          if (job.state === 'failed') throw Error(job.error);
          if (actions.length === 1 || i === submitted.length - 1 || onDone) {
            const res = await state.refetch();
            const e = res.data?.entries.find((x) => x.id === job.result);
            if (e) {
              setLast(e);
              onDone?.(e);
            }
          }
        } catch (err) {
          failed++;
          reason = (err as Error).message;
        }
      }
      setMessage(
        failed
          ? ''
          : actions.length > 1
            ? 'Batch complete. Review the results in the library.'
            : 'Saved'
      );
      if (failed)
        setError((actions.length > 1 ? failed + ' failed. ' : '') + reason);
    } finally {
      void state.refetch();
      void qc.invalidateQueries({ queryKey: queryKeys.balance() });
      void qc.invalidateQueries({ queryKey: queryKeys.me() });
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    client,
    run,
    find,
    entries,
    jobs,
    busy,
    message,
    error: error || state.error?.message || people.error?.message,
    last,
    characters: people.data ?? [],
    refresh: () => state.refetch(),
    cost: (a: StudioAction) => studioCost(a, entries),
  };
}
export type StudioController = ReturnType<typeof useStudio>;
