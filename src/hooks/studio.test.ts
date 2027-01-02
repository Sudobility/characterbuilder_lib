import { expect, it } from 'vitest';
import { reorder } from './useStudio';

it('keeps outfit assignments tied to characters after drag and drop', () => {
  const members = ['Ada', 'Kai', 'Charlie'];
  const outfits = { Ada: 'sneakers', Kai: 'heels', Charlie: 'boots' };
  const next = reorder(members, 0, 2);
  expect(next).toEqual(['Kai', 'Charlie', 'Ada']);
  expect(next.map((id) => outfits[id as keyof typeof outfits])).toEqual([
    'heels',
    'boots',
    'sneakers',
  ]);
  expect(members).toEqual(['Ada', 'Kai', 'Charlie']);
});
