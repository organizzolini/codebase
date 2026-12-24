import { Tags } from "lucide-react";
import { createElement } from "react";

import { DERIVED_FILTERS } from "../../../../query-string.constants";
import { toLinkLevel } from "../../../../query-string.utilities";
import { isFieldSlug } from "../../../use-group-query/event-group-layouts.utilities";
import { DEFAULT_GROUP_LABEL } from "../../../use-group-query/event-groups.constants";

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

/**
 * Names a level: the default "Tags", else each field it groups by, with its tags.
 */
export function toDescribeLevel(
  sources: Readonly<DescribeLevelSources>,
): (slugs: readonly string[]) => LevelLook {
  const whole = new Set(sources.standing.flat());

  return (entries) => {
    const slugs = toLinkLevel(entries);

    return slugs.length === whole.size && slugs.every((slug) => whole.has(slug))
      ? describeDefault()
      : joinParts(listParts(slugs, sources));
  };
}

/**
 * The Filter menu's attributes: each tag root under Tags, then the derived fields.
 */
export function toFilterAttributes(
  rows: readonly QueryCatalogOption[],
): QueryAttribute[] {
  const attributes: QueryAttribute[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows[0]?.children ?? []) {
    const { discrete, ...root } = toRootAttribute(row);
    const tags = discrete?.options ?? [];
    // A root that can be filtered itself is the first of its own options.
    const own = row.folder
      ? []
      : [{ icon: row.icon, name: row.name, slug: row.slug }];

    attributes.push({
      ...root,
      category: "Tags",
      discrete: { options: [...own, ...tags] },
      parents: undefined,
      strips: ["filter"],
    });
  }

  return [...attributes, ...DERIVED_FILTERS];
}

/**
 * The attributes of the Group rows: Tag over each root, Date over each edge's periods. Selectable roots list tags to select.
 */
export function toGroupAttributes(
  rows: readonly QueryCatalogOption[],
  selectable: readonly QueryCatalogOption[],
): QueryAttribute[] {
  const attributes: QueryAttribute[] = [];
  const offered = new Map(selectable.map((root) => [root.slug, root]));

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows) {
    attributes.push({
      ...toAttribute(row),
      defaultOpen: row.slug === "tags",
      strips: [],
    });

    for (const child of row.children ?? []) {
      if (row.slug === "date") {
        attributes.push(...toEdgeAttributes(child));
      } else {
        attributes.push(toRootAttribute(child, offered.get(child.slug)));
      }
    }
  }

  return attributes;
}

/** The facet tree's options, those beneath a root titled with their path. */
export function toTitledOptions(
  options: readonly QueryCatalogOption[],
  toPath: (trail: string[]) => string[] = (trail) => trail,
  above: readonly string[] = [],
): QueryCatalogOption[] {
  // A loop rather than a mapping callback keeps the call stacks shallow.
  const titled: QueryCatalogOption[] = [];

  for (const option of options) {
    const trail = [...above, option.name];

    titled.push({
      ...option,
      ...(option.children && {
        children: toTitledOptions(option.children, toPath, trail),
      }),
      ...(above.length === 0 ? {} : { title: toPath(trail).join(" › ") }),
    });
  }

  return titled;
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

/** A date edge and its periods, each by the API's underscored slug. */
function toEdgeAttributes(row: QueryCatalogOption): QueryAttribute[] {
  const attributes = [{ ...toAttribute(row), parents: ["date"] }];

  for (const period of row.children ?? []) {
    attributes.push({
      ...toAttribute(period),
      parents: [row.slug],
      slug: period.slug.replace("-", "_"),
      strips: ["group"],
    });
  }

  return attributes;
}

/** A tag root: its tags are what Group picks, and what Select lists beneath. */
function toRootAttribute(
  row: QueryCatalogOption,
  selectable?: QueryCatalogOption,
): QueryAttribute {
  const tags = toTitledOptions(row.children ?? []);
  const attribute: QueryAttribute = {
    ...toAttribute(row),
    ...(tags.length > 0 && { discrete: { options: tags } }),
    parents: ["tags"],
    strips: ["group"],
  };

  if (selectable === undefined) return attribute;

  const { children, folder } = selectable;

  // Select draws a root it cannot tick as a folder; Group boxes every root.
  return { ...attribute, children, folder, strips: ["group", "select"] };
}
