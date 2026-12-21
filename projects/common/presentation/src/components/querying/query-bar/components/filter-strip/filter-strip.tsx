import { Filter } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, setSlice, toSingle } from "../../query-bar.utilities";

import { RangeInputs } from "./components/range-inputs/range-inputs";
import { addNode, mapAt } from "./filter-tree.utilities";

import type {
  QueryFilterNode,
  QueryBarStripProperties,
  QueryCatalog,
} from "../../query-bar.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What `toFacet` reads of the strip, so a node's facet can edit the tree. */
interface FacetContext {
  add: (path: readonly number[], value: string) => void;
  catalog: QueryCatalog;
  edit: (
    path: readonly number[],
    replace: (found: QueryFilterNode) => QueryFilterNode | undefined,
  ) => void;
  menu: QueryMenuModel;
}

/** The strip's properties, and what loads a group's filters. */
export interface FilterStripProperties extends QueryBarStripProperties {
  /**
   * Called with a group's slug as its menu first opens it without filters.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
}

// 🔐 Private Constants

const FILTER = "filter:";
const GROUP = "group:";
const RANGE = "range:";

// 🧩 Component

/**
 * Renders the filter strip: an AND/OR/NOT tree of filters and ranges, edited a node at a time.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const { catalog, onChange, onLoadFilters, value } = properties;

  // 🏗 Setup
  const root = value.filtering?.root;
  const items = toAddItems(catalog);

  // 💪 Handlers
  const setRoot = (next: QueryFilterNode | undefined): void => {
    onChange(
      setSlice(
        value,
        "filtering",
        next === undefined ? undefined : { root: next },
      ),
    );
  };
  const context: FacetContext = {
    add: (path, added) => {
      const node = toNode(added);

      setRoot(
        root === undefined
          ? addNode(undefined, node)
          : mapAt(root, path, (found) => addNode(found, node)),
      );
    },
    catalog,
    edit: (path, replace) => {
      setRoot(root === undefined ? undefined : mapAt(root, path, replace));
    },
    menu: {
      items,
      multiple: false,
      onExpand: (group) => {
        onLoadFilters?.(group.slice(GROUP.length));
      },
      onValueChange: () => {},
      value: [],
    },
  };

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        closeOnPick: true,
        facets: root === undefined ? [] : [toFacet(root, [], context)],
        icon: Filter,
        menu: {
          ...context.menu,
          onValueChange: toSingle((added) => {
            context.add([], added);
          }),
        },
        title: "Filter",
      }}
    />
  );
}

// 🔏 Private Functions

/** What the add menu offers: filters by group, ranges, and empty groups. */
function toAddItems(catalog: QueryCatalog): QueryMenuNode[] {
  return [
    {
      children: catalog.groups.map((group) => ({
        children: group.filters?.map((filter) => ({
          label: filter.name,
          links: filter.links,
          note: filter.note,
          value: `${FILTER}${group.slug}/${filter.slug}`,
        })),
        label: group.name,
        lazy: group.filters === undefined,
        links: group.links,
        note: group.note,
        value: `${GROUP}${group.slug}`,
      })),
      label: "Filter",
      value: "filters",
    },
    {
      children: catalog.fields
        .filter((field) => field.numeric)
        .map((field) => ({
          label: field.name,
          links: field.links,
          note: field.note,
          value: `${RANGE}${field.slug}`,
        })),
      label: "Range",
      value: "ranges",
    },
    { label: "AND group", value: "and" },
    { label: "OR group", value: "or" },
  ];
}

/** The node an add-menu value stands for. */
function toNode(added: string): QueryFilterNode {
  if (added.startsWith(FILTER)) {
    return { filter: added.slice(FILTER.length) };
  }

  if (added.startsWith(RANGE)) {
    return { range: { field: added.slice(RANGE.length) } };
  }

  return added === "and" ? { and: [] } : { or: [] };
}

/** A node's facet, with its children's nested beneath. */
function toFacet(
  node: QueryFilterNode,
  path: readonly number[],
  context: FacetContext,
  parentIsNot = false,
): QueryFacetModel {
  const key = path.join("/") || "root";
  const remove = {
    key: "remove",
    label: "×",
    onPress: () => {
      context.edit(path, () => undefined);
    },
    title: "Remove",
  };
  const negate = parentIsNot || path.length === 0
    ? []
    : [
        {
          key: "not",
          label: "NOT",
          onPress: () => {
            context.edit(path, (found) => ({ not: found }));
          },
          title: "Negate",
        },
      ];

  if ("not" in node) {
    return {
      children: [toFacet(node.not, [...path, 0], context, true)],
      key,
      label: "NOT",
      onPress: () => {
        context.edit(path, (found) => ("not" in found ? found.not : found));
      },
      segments: [remove],
      title: "Unwrap NOT",
    };
  }

  if ("filter" in node) {
    const [group = "", slug = ""] = node.filter.split("/");
    const name =
      context.catalog.groups
        .find((entry) => entry.slug === group)
        ?.filters?.find((entry) => entry.slug === slug)?.name ?? node.filter;

    return { key, label: name, segments: [...negate, remove] };
  }

  if ("range" in node) {
    const { field } = node.range;
    const name = nameOf(context.catalog.fields, field);

    return {
      content: (
        <RangeInputs
          bounds={node.range}
          name={name}
          onChange={(bounds) => {
            context.edit(path, () => ({ range: { field, ...bounds } }));
          }}
        />
      ),
      key,
      label: name,
      segments: [...negate, remove],
    };
  }

  const isAnd = "and" in node;

  return {
    children: (isAnd ? node.and : node.or).map((child, index) =>
      toFacet(child, [...path, index], context),
    ),
    key,
    label: isAnd ? "AND" : "OR",
    onPress: () => {
      context.edit(path, (found) => {
        if ("and" in found) {
          return { or: found.and };
        }

        return "or" in found ? { and: found.or } : found;
      });
    },
    segments: [
      {
        key: "add",
        label: "+",
        menu: {
          ...context.menu,
          onValueChange: toSingle((added) => {
            context.add(path, added);
          }),
        },
        title: "Add to group",
      },
      ...negate,
      remove,
    ],
    title: `Switch to ${isAnd ? "OR" : "AND"}`,
  };
}
