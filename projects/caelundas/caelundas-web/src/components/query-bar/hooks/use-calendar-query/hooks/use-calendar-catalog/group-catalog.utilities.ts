import { Tags } from "lucide-react";
import { createElement } from "react";

import { isFieldSlug } from "../../../use-group-query/event-group-layouts.utilities";
import { DEFAULT_GROUP_LABEL } from "../../../use-group-query/event-groups.constants";

import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type {
  DescribeLevelSources,
  LevelLook,
  LevelPart,
} from "./use-calendar-catalog.types";
import type {
  CascaderNode,
  QueryCatalogGroup,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The groups of the facet tree's rows: Tag over each tag root, Date over each edge's periods.
 */
export function toCatalogGroups(
  rows: readonly CascaderNode[],
): QueryCatalogGroup[] {
  const groups: QueryCatalogGroup[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows) {
    const nested: QueryCatalogGroup[] = [];

    for (const child of row.children ?? []) {
      nested.push(
        row.value === "date"
          ? toEdgeGroup(child)
          : { ...toGroup(child), filters: toTagOptions(child.children ?? []) },
      );
    }

    groups.push({
      ...toGroup(row),
      children: nested,
      defaultOpen: row.value === "tags",
    });
  }

  return groups;
}

/**
 * Names a level: the default "Tags", else each field it groups by, with its tags.
 */
export function toDescribeLevel(
  sources: Readonly<DescribeLevelSources>,
): (slugs: readonly string[]) => LevelLook {
  const whole = new Set(sources.standing.flat());

  return (slugs) =>
    slugs.length === whole.size && slugs.every((slug) => whole.has(slug))
      ? describeDefault()
      : joinParts(listParts(slugs, sources));
}

/** The facet tree's rows as catalog options, those beneath a root titled. */
export function toTagOptions(
  nodes: readonly CascaderNode[],
  toPath: (trail: string[]) => string[] = (trail) => trail,
  above: readonly string[] = [],
): QueryCatalogOption[] {
  // A loop rather than a mapping callback keeps the call stacks shallow.
  const options: QueryCatalogOption[] = [];

  for (const node of nodes) {
    const trail = [...above, node.label];

    options.push({
      ...(Object.hasOwn(new Object(node.data), "folder") && { folder: true }),
      icon: node.icon,
      ...(node.keywords && { keywords: node.keywords }),
      name: node.label,
      note: node.description,
      slug: node.value,
      ...(node.children && {
        children: toTagOptions(node.children, toPath, trail),
      }),
      ...(above.length === 0 ? {} : { title: toPath(trail).join(" › ") }),
    });
  }

  return options;
}

// 🔏 Private Functions

/** The default grouping's name and icon. */
function describeDefault(): LevelLook {
  return {
    icon: createElement(Tags, { "aria-hidden": true }),
    name: DEFAULT_GROUP_LABEL,
    title: DEFAULT_GROUP_LABEL,
  };
}

/** A field's name and path for the slugs of a level it holds. */
function describeField(
  field: Readonly<EventGroupField>,
  ids: readonly string[],
  summarizeTags: DescribeLevelSources["summarizeTags"],
): LevelPart {
  if (field.isDerived || (ids.length === 1 && ids[0] === field.id)) {
    return { icon: field.icon, name: field.label, path: field.label };
  }

  const summary = summarizeTags(field, ids);
  // A tag named as its root adds nothing to the path: Body, not Body › Body.
  const rest = summary.names.filter((name) => name !== field.label);

  return {
    icon: summary.icon ?? field.icon,
    name: summary.label,
    path:
      rest.length === 0 ? field.label : `${field.label} › ${rest.join(", ")}`,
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
  { fields, summarizeTags }: Readonly<DescribeLevelSources>,
): LevelPart[] {
  return fields.flatMap((field) => {
    const ids = slugs.filter((slug) => isFieldSlug(field, slug));

    return ids.length === 0 ? [] : [describeField(field, ids, summarizeTags)];
  });
}

/** A date edge, holding its periods by the API's underscored slugs. */
function toEdgeGroup(row: CascaderNode): QueryCatalogGroup {
  const periods: QueryCatalogGroup[] = [];

  for (const period of row.children ?? []) {
    periods.push({ ...toGroup(period), slug: period.value.replace("-", "_") });
  }

  return { ...toGroup(row), children: periods };
}

/** A row as a group with no tags, a folder where the row is one. */
function toGroup(row: CascaderNode): QueryCatalogGroup {
  const isFolder =
    Object.hasOwn(row.data ?? {}, "folder") || row.value === "tags";

  return {
    filters: [],
    ...(isFolder ? { folder: true } : {}),
    icon: row.icon,
    ...(row.keywords && { keywords: row.keywords }),
    name: row.label,
    note: row.description,
    slug: row.value,
  };
}
