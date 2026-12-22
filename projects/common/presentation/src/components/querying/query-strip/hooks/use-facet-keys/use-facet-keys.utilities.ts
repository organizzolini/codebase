import type { FacetKeys } from "./use-facet-keys.types";

// 🌎 Public Functions

/** Each facet's key: its own, else that of the facet it replaced, else new. */
export function toFacetKeys(
  ids: readonly string[],
  last: FacetKeys,
): FacetKeys {
  const own: (number | undefined)[] = [];
  const keys: string[] = [];
  let { used } = last;

  // Names may repeat: each keeps its own place, else takes the first of its
  // name that is neither taken nor still holding that name.
  for (const [index, id] of ids.entries()) {
    let at = last.ids[index] === id ? index : last.ids.indexOf(id);

    while (at !== index && at >= 0 && (own.includes(at) || ids[at] === id)) {
      at = last.ids.indexOf(id, at + 1);
    }

    own.push(at < 0 ? undefined : at);
  }

  for (const [index, at] of own.entries()) {
    let key = last.keys[at ?? (own.includes(index) ? -1 : index)];

    if (key === undefined) {
      used += 1;
      key = `facet-${used}`;
    }

    keys.push(key);
  }

  return { ids, keys, used };
}

// 🔏 Private Functions
