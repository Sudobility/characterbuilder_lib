/**
 * Demographic ancestry taxonomy helpers (moved here from
 * `characterbuilder_ui/components/AncestryPicker` so the picker stays
 * presentational). Pure domain logic over `ANCESTRY_FOREST`: flatten the forest
 * into an indented, searchable row list, reconstruct a node's ancestor `path`,
 * label a path, and resolve a describe-inferred ancestry string to a path.
 */
import {
  ANCESTRY_FOREST,
  type AncestryNode,
} from '@sudobility/characterbuilder_types';

export type AncestryRow = { node: AncestryNode; depth: number };
export type AncestryIndex = {
  byId: Map<string, AncestryNode>;
  parent: Map<string, string>; // child id → parent id
  rows: AncestryRow[]; // pre-order flatten, for the indented searchable list
};

export function buildAncestryIndex(
  forest: AncestryNode[] = ANCESTRY_FOREST
): AncestryIndex {
  const byId = new Map<string, AncestryNode>();
  const parent = new Map<string, string>();
  const rows: AncestryRow[] = [];
  const walk = (n: AncestryNode, depth: number, parentId?: string) => {
    byId.set(n.id, n);
    if (parentId) parent.set(n.id, parentId);
    rows.push({ node: n, depth });
    n.children?.forEach((c) => walk(c, depth + 1, n.id));
  };
  forest.forEach((n) => walk(n, 0));
  return { byId, parent, rows };
}

/** The ancestor chain (root → node) for a node id, used to reconstruct `path`. */
export function pathFor(id: string, index: AncestryIndex): string[] {
  const chain: string[] = [];
  let cur: string | undefined = id;
  while (cur) {
    chain.unshift(cur);
    cur = index.parent.get(cur);
  }
  return chain;
}

/** The label of the deepest chosen node in a path (undefined = "any"). */
export function pathLabel(
  path: string[],
  index?: AncestryIndex
): string | undefined {
  const idx = index ?? buildAncestryIndex();
  const last = path[path.length - 1];
  return last ? idx.byId.get(last)?.label : undefined;
}

/**
 * Resolve a describe-inferred ancestry to a picker `path`. Tries the specific
 * sub-population note ("Chinese") first, then the broad ancestry enum
 * ("east-asian"), matching a taxonomy node by id / label / alias (case- and
 * separator-insensitive). Returns `[]` when nothing matches.
 */
export function pathForAncestry(ancestry?: string, note?: string): string[] {
  const index = buildAncestryIndex();
  const norm = (s: string) => s.trim().toLowerCase();
  const slug = (s: string) => norm(s).replace(/\s+/g, '-');
  const find = (q?: string): AncestryNode | undefined => {
    if (!q) return undefined;
    const n = norm(q);
    const s = slug(q);
    for (const { node } of index.rows) {
      if (norm(node.id) === n || norm(node.id) === s) return node;
      if (norm(node.label) === n) return node;
      if (node.aliases?.some((a) => norm(a) === n || slug(a) === s))
        return node;
    }
    return undefined;
  };
  const node = find(note) ?? find(ancestry);
  return node ? pathFor(node.id, index) : [];
}
