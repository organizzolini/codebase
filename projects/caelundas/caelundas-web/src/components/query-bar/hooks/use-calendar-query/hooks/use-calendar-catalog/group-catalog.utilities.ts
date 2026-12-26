import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import {
  DERIVED_FILTERS,
  PERIOD_FILTERS,
} from "../../../../query-string.constants";
import { HEADING_PREFIX } from "../../../use-facet-tree/use-facet-tree.constants";
import { isFieldSlug } from "../../../use-group-query/event-group-layouts.utilities";

import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type {
  DescribeLevelSources,
  LevelLook,
  LevelPart,
} from "./use-calendar-catalog.types";
import type {
  QueryAttribute,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🌎 Public Functions

/** The field rows of a menu's tree, those beneath a heading with its name. */
export function listFieldRows(
  rows: readonly QueryCatalogOption[],
): { heading?: string; row: QueryCatalogOption }[] {
  const fields: { heading?: string; row: QueryCatalogOption }[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows) {
    if (!row.slug.startsWith(HEADING_PREFIX)) {
      fields.push({ row });
      continue;
    }

    for (const child of row.children ?? []) {
      fields.push({ heading: row.name, row: child });
    }
  }

  return fields;
}

/** Names a level, given its attribute or its chosen `attribute/value` headings. */
export function toDescribeLevel(
  sources: Readonly<DescribeLevelSources>,
): (slugs: readonly string[]) => LevelLook {
  return (entries) =>
    joinParts(
      listParts(
        entries.map((entry) => entry.slice(entry.indexOf("/") + 1)),
        sources,
      ),
    );
}

/**
 * The Filter menu's attributes: each attribute field under its heading, the periods it can filter, then the rest.
 */
export function toFilterAttributes(
  rows: readonly QueryCatalogOption[],
  fields: readonly EventGroupField[],
): QueryAttribute[] {
  const attributes: QueryAttribute[] = [];

  // A loop rather than callbacks keeps the call stacks shallow.
  for (const { heading, row } of listFieldRows(rows)) {
    const { children = [], folder, icon, name, slug } = row;
    // A field that can be filtered itself is the first of its own options.
    const own = folder ? [] : [{ icon, name, slug }];

    attributes.push({
      ...toAttribute(row),
      category: heading,
      discrete: { options: [...own, ...children] },
      strips: ["filter"],
    });
  }

  return [...attributes, ...toPeriodFilters(fields), ...DERIVED_FILTERS];
}

/**
 * The attributes of the Group rows: each field under its heading, Date over each edge's periods. The selectable fields join Select.
 */
export function toGroupAttributes(
  rows: readonly QueryCatalogOption[],
  selectable: readonly QueryCatalogOption[],
): QueryAttribute[] {
  const attributes: QueryAttribute[] = [];
  const selected = new Set(selectable.map(({ slug }) => slug));

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows) {
    if (row.slug === "date") {
      attributes.push(toAttribute(row));

      for (const edge of row.children ?? []) {
        attributes.push(...toEdgeAttributes(edge));
      }

      continue;
    }

    if (!row.slug.startsWith(HEADING_PREFIX)) {
      attributes.push(toFieldAttribute(row, selected));
      continue;
    }

    attributes.push({ ...toAttribute(row), defaultOpen: true });

    for (const child of row.children ?? []) {
      attributes.push({
        ...toFieldAttribute(child, selected),
        parents: [row.slug],
      });
    }
  }

  return attributes;
}

// 🔏 Private Functions

/** A field's name and path for the slugs of a level it holds. */
function describeField(
  field: Readonly<EventGroupField>,
  ids: readonly string[],
  summarizeAttributes: DescribeLevelSources["summarizeAttributes"],
): LevelPart {
  const summary = ids.includes(field.id)
    ? undefined
    : summarizeAttributes(field, ids);

  // A date group, or a field whole, is its own name.
  if (summary === undefined) {
    return { icon: field.icon, name: field.label, path: field.label };
  }

  return {
    icon: summary.icon ?? field.icon,
    name: summary.label,
    path: `${field.label}${NAME_SEPARATOR}${summary.names.join(", ")}`,
  };
}

/** The level's parts as one look; none without a part. */
function joinParts(parts: readonly LevelPart[]): LevelLook {
  return parts.length === 0
    ? undefined
    : {
        icon: parts[0]?.icon,
        name: parts.map((part) => part.name).join(", "),
        title: parts.map((part) => part.path).join(", "),
      };
}

/** One part for each field the slugs sit under, in the fields' order. */
function listParts(
  slugs: readonly string[],
  { fields, summarizeAttributes }: Readonly<DescribeLevelSources>,
): LevelPart[] {
  return fields.flatMap((field) => {
    const ids = slugs.filter((slug) => isFieldSlug(field, slug));

    return ids.length === 0
      ? []
      : [describeField(field, ids, summarizeAttributes)];
  });
}

/** A row as an attribute offered nowhere yet. */
function toAttribute(row: QueryCatalogOption): QueryAttribute {
  const { icon, keywords, name, note, slug } = row;

  return {
    icon,
    ...(keywords && { keywords }),
    name,
    note,
    slug,
    strips: [],
  };
}

/** A date edge and its periods. */
function toEdgeAttributes(row: QueryCatalogOption): QueryAttribute[] {
  const attributes = [{ ...toAttribute(row), parents: ["date"] }];

  for (const period of row.children ?? []) {
    attributes.push({
      ...toAttribute(period),
      parents: [row.slug],
      strips: ["group"],
    });
  }

  return attributes;
}

/** An attribute field, whose values Group picks; Select lists the field alone. */
function toFieldAttribute(
  row: QueryCatalogOption,
  selectable: ReadonlySet<string>,
): QueryAttribute {
  return {
    ...toAttribute(row),
    ...(row.children && { discrete: { options: row.children } }),
    strips: selectable.has(row.slug) ? ["group", "select"] : ["group"],
  };
}

/** A filter for each period the site can filter, under the answer's name. */
function toPeriodFilters(fields: readonly EventGroupField[]): QueryAttribute[] {
  const filters: QueryAttribute[] = [];

  for (const { id, menuLabel, menus, period } of fields) {
    const control = PERIOD_FILTERS[period ?? ""];

    if (control && menuLabel !== undefined && menus.isFilterable) {
      filters.push({ ...control, name: menuLabel, slug: id });
    }
  }

  return filters;
}
