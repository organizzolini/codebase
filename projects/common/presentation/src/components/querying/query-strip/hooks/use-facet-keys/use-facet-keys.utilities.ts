import type { FacetKeys } from "./use-facet-keys.types";

// 🌎 Public Functions

/** Each facet's key: its own, else that of the facet it replaced, else new. */
export function toFacetKeys(
  ids: readonly string[],
  last: FacetKeys,
): FacetKeys {
  const taken = new Set<number>();
  const own: (number | undefined)[] = [];
  const keys: string[] = [];
  let { used } = last;

  // Names may repeat, so each takes the first of its own not yet taken.
  for (const id of ids) {
    let at = last.ids.indexOf(id);

    while (at >= 0 && taken.has(at)) at = last.ids.indexOf(id, at + 1);
    own.push(at < 0 ? undefined : at);
    taken.add(at);
  }

  for (const [index, at] of own.entries()) {
    let key = last.keys[at ?? (taken.has(index) ? -1 : index)];

    if (key === undefined) {
      used += 1;
      key = `facet-${used}`;
    }

    keys.push(key);
  }

  return { ids, keys, used };
}

// 🔏 Private Functions
