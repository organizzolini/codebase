import {
  DEFAULT_SORT,
  LAYOUTS,
  SORTS,
  VALUE_SORT,
  VIEWS,
} from "../../numbers-page.constants";

import type { ApiAttributes, NumbersCatalog } from "../../numbers-page.types";
import type { Attribute, QueryCatalogLink } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The query bar's catalog, with no way to display yet: the API's attributes as
 * they are, each OEIS sequence one of its links.
 */
export function toQueryCatalog(api: ApiAttributes): NumbersCatalog {
  const orders = [VALUE_SORT];
  const selected: string[] = [];
  const tags: string[] = [];
  const attributes: Attribute[] = [];

  for (const { oeis, ...row } of api.attributes) {
    const { isSelectingDefault, isSortable, slug, valueType } = row;
    const links: QueryCatalogLink[] = [];

    for (const id of oeis) {
      links.push({ href: `https://oeis.org/${id}`, label: id });
    }

    attributes.push({ ...row, links });
    if (isSortable) orders.push(slug);
    if (isSelectingDefault) selected.push(slug);
    // A number's tags are every slug that is not a number attribute's.
    if (valueType !== "NUMBER") tags.push(slug);
  }

  return {
    attributes,
    defaultSelecting: { attributes: selected },
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    layouts: LAYOUTS,
    limits: api.limits,
    metrics: api.metrics,
    sorts: SORTS,
    tags,
    views: VIEWS,
  };
}

// 🔏 Private Functions
