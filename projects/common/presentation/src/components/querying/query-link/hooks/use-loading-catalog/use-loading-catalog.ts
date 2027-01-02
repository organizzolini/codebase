import { DAY } from "../../../query-bar/components/facet-actions/facet-actions.constants";
import {
  BARE_ATTRIBUTE,
  PICKING_OPERATORS,
  SEARCH_EITHER,
} from "../../../query-bar/query-bar.constants";
import { RELEVANCE_SORT } from "../../components/query-language/query-language.constants";
import { SCORING_OPERATORS } from "../../query-link.constants";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";
import type {
  NamedPicks,
  UseLoadingCatalogResult,
} from "./use-loading-catalog.types";

// 🔐 Private Constants

/** The root the named attributes stand under. */
const NAMED_ROOT = "root-named";

// 🧩 Hook

/**
 * Makes the catalog of a query whose attributes are unread, so that its bar shows and changes it meanwhile.
 */
export function useLoadingCatalog(): UseLoadingCatalogResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toLoadingCatalog };
}

// 🔏 Private Functions

/** What each slug a query names is picked as. */
function listNamed(
  catalog: QueryCatalog,
  { filtering, grouping, selecting, sorting }: Partial<QueryState>,
): NamedPicks {
  const named: NamedPicks = new Map();
  // The page's own sorts, which are no attribute.
  const own = new Set([
    RELEVANCE_SORT,
    ...(catalog.sorts ?? []).map(({ slug }) => slug),
  ]);
  const rules = filtering?.rules ?? [];

  for (const slug of grouping?.facets ?? []) {
    named.set(slug, { isGroupable: true });
  }

  for (const { field } of sorting?.facets ?? []) {
    if (!own.has(field)) {
      named.set(field, { ...named.get(field), isSortable: true });
    }
  }

  for (const slug of selecting?.attributes ?? []) {
    named.set(slug, { ...named.get(slug), isSelectable: true });
  }

  for (const rule of rules) {
    named.set(rule.field, {
      ...named.get(rule.field),
      isFilterable: true,
      valueType: toValueType(rule),
    });
  }

  for (const { field, operator, values } of rules) {
    for (const slug of PICKING_OPERATORS.has(operator) ? values : []) {
      if (!named.has(slug)) named.set(slug, { of: field });
    }
  }

  return named;
}

/** The catalog with what the query names in place of the attributes and metrics unread. */
function toLoadingCatalog<TCatalog extends QueryCatalog>(
  catalog: TCatalog,
  query: Partial<QueryState>,
): TCatalog {
  const { filtering, selecting, viewing } = query;
  // The box writes again the rules it wrote, and waits where there are none.
  const either = filtering?.rules.filter(
    (rule) => rule.either === SEARCH_EITHER,
  );
  const text = either?.find(({ operator }) => !PICKING_OPERATORS.has(operator));
  // A pick can join the search's "or", but holds no text.
  const search = either?.filter(({ values }) => values[0] === text?.values[0]);

  return {
    ...catalog,
    attributes: toNamedAttributes(listNamed(catalog, query)),
    isLoading: true,
    metrics: toNamedOptions(catalog.metrics, selecting?.metrics),
    search: catalog.search && (search ?? []),
    // A page that lists its own views knows them all.
    ...(catalog.views.length === 0 && {
      views: toNamedOptions([], viewing && [viewing.view]),
    }),
  };
}

/** The slugs as attributes, each offered only where it is picked. */
function toNamedAttributes(named: NamedPicks): Attribute[] {
  if (named.size === 0) return [];

  const attributes: Attribute[] = [
    { ...BARE_ATTRIBUTE, name: "Selected", slug: NAMED_ROOT },
  ];

  for (const [slug, { of, ...facts }] of named) {
    attributes.push({
      ...BARE_ATTRIBUTE,
      ...facts,
      // A value's slug often starts with its attribute's.
      name: toWords(
        of !== undefined && slug.startsWith(`${of}-`)
          ? slug.slice(of.length + 1)
          : slug,
      ),
      parents: [{ order: attributes.length, slug: of ?? NAMED_ROOT }],
      slug,
    });
  }

  return attributes;
}

/** The options, and one for each slug picked that none has. */
function toNamedOptions(
  options: readonly QueryCatalogOption[] = [],
  picked: readonly string[] = [],
): QueryCatalogOption[] {
  const named = new Map(options.map((option) => [option.slug, option]));

  for (const slug of picked) {
    if (!named.has(slug)) named.set(slug, { name: toWords(slug), slug });
  }

  return [...named.values()];
}

/** The kind of value a rule compares, told from how it compares. */
function toValueType({
  operator,
  values,
}: QueryFilterRule): Attribute["valueType"] {
  if (PICKING_OPERATORS.has(operator)) return "CATEGORY";

  if (SCORING_OPERATORS.has(operator) || operator === "CONTAINS") return "TEXT";

  const [low = "", high = ""] = values;

  // Either end of a range may be open.
  return DAY.test(low || high) ? "DATE" : "NUMBER";
}

/** A slug in words, such as "Event type" for `event-type`. */
function toWords(slug: string): string {
  const words = slug.replace(/^root-/u, "").replaceAll("-", " ");

  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}
