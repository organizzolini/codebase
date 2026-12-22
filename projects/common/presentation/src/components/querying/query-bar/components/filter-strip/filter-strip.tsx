import { Filter } from "lucide-react";
import { useRef as useReference, useState } from "react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { setSlice, toFold, toNodes } from "../../query-bar.utilities";

import { FilterNode } from "./components/filter-node/filter-node";
import {
  EMPTY_ROOT,
  FILTER_PREFIX,
  GROUP_PREFIX,
  RANGE_PREFIX,
} from "./filter-strip.constants";
import {
  addNode,
  isSameTree,
  mapAt,
  prune,
  toNode,
} from "./filter-tree.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogOption,
} from "../../query-bar.types";
import type { FilterContext } from "./filter-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and what loads a group's filters. */
export interface FilterStripProperties extends QueryBarStripProperties {
  /**
   * Called with a group's slug as its menu first opens it without filters.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
}

// 🧩 Component

/**
 * Renders the filter strip: an AND/OR/NOT tree of filters and ranges, edited a node at a time.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const { catalog, onChange, onLoadFilters, value } = properties;

  // 🪝 Hooks
  // The tree as edited, which may hold an empty group or an unbounded range
  // the API would refuse; only its valid part is handed on.
  const root = value.filtering?.root;
  const [draft, setDraft] = useState(root);
  const [seen, setSeen] = useState(root);
  const requested = useReference(new Set<string>());

  // 🏗 Setup
  // A group whose filters arrived is answered; one still without may be asked again.
  for (const group of catalog.groups) {
    if (group.filters !== undefined) {
      requested.current.delete(`${GROUP_PREFIX}${group.slug}`);
    }
  }

  if (root !== seen) {
    setSeen(root);

    if (!isSameTree(draft === undefined ? undefined : prune(draft), root)) {
      setDraft(root);
    }
  }

  // 💪 Handlers
  const edit: FilterContext["edit"] = (path, replace) => {
    const next = mapAt(draft ?? EMPTY_ROOT, path, replace);
    const valid = next === undefined ? undefined : prune(next);

    setDraft(next);

    if (!isSameTree(valid, root)) {
      onChange(
        setSlice(
          value,
          "filtering",
          valid === undefined ? undefined : { root: valid },
        ),
      );
    }
  };
  const context: FilterContext = {
    catalog,
    edit,
    menu: {
      items: toAddItems(catalog),
      multiple: false,
      // Once per group: asking again while the first answer is awaited helps no one.
      onExpand: (group) => {
        if (!requested.current.has(group)) {
          requested.current.add(group);
          onLoadFilters?.(group.slice(GROUP_PREFIX.length));
        }
      },
      onValueChange: () => {},
      value: [],
    },
  };

  // 🎨 Markup
  return (
    <QueryStrip
      fold={toFold(properties, "filter")}
      model={{
        closeOnPick: true,
        extra:
          draft === undefined ? null : (
            <FilterNode
              node={draft}
              site={{ context, parentIsNot: false, path: [] }}
            />
          ),
        facets: [],
        icon: Filter,
        menu: {
          ...context.menu,
          onValueChange: (values) => {
            const added = toNode(values[0] ?? "");

            if (added !== undefined) {
              context.edit([], (found) => addNode(found, added));
            }
          },
        },
        title: "Filter",
      }}
    />
  );
}

// 🔏 Private Functions

/** What the add menu offers: filters by group, ranges, and empty groups. */
function toAddItems(catalog: QueryCatalog): QueryMenuNode[] {
  const groups: QueryMenuNode[] = [];
  const fields: QueryCatalogOption[] = [];

  for (const group of catalog.groups) {
    groups.push({
      children:
        group.filters === undefined
          ? undefined
          : toNodes(group.filters, `${FILTER_PREFIX}${group.slug}/`),
      label: group.name,
      lazy: group.filters === undefined,
      links: group.links,
      note: group.note,
      value: `${GROUP_PREFIX}${group.slug}`,
    });
  }

  for (const field of catalog.fields) {
    if (field.numeric) {
      fields.push(field);
    }
  }

  return [
    { children: groups, label: "Filter", value: "filters" },
    {
      children: toNodes(fields, RANGE_PREFIX),
      label: "Range",
      value: "ranges",
    },
    { label: "AND group", value: "and" },
    { label: "OR group", value: "or" },
    { label: "NOT group", value: "not" },
  ];
}
