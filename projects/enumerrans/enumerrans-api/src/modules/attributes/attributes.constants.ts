import {
  ATTRIBUTES,
  BUCKETS,
  FIELDS,
  IMPLIED_VALUES,
  ROOTS,
  TAGS,
} from "@codebase/enumerrans-core";
import { QueryStrip } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";

import {
  bucketRankSql,
  bucketSlugSql,
  tagColumnOf,
} from "../numbers-query/modules/numbers-map/numbers-map.utilities";
import {
  CATEGORY_ATTRIBUTE_OPERATORS,
  NUMBER_ATTRIBUTE_OPERATORS,
} from "../requests/requests.constants";
import { isScale } from "../requests/requests.utilities";

import type { AttributeDefinition } from "./attributes.types";

// 🔐 Private Constants

/** The implied values, looked up by any value's slug. */
const impliedOf: Partial<Record<string, readonly string[]>> = IMPLIED_VALUES;

/** What a slug cites: its tag's sequences, else its field's. */
const oeisOf = (slug: string): string[] => [
  ...([...TAGS, ...FIELDS].find((entry) => entry.slug === slug)?.oeis ?? []),
];

/** A row's facts beside its name, and what follows from them. */
const rowOf = (
  { name, note, slug }: Pick<AttributeDefinition, "name" | "note" | "slug">,
  facts: Partial<AttributeDefinition>,
): AttributeDefinition => {
  const row = {
    groupingSteps: null,
    implies: null,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: false,
    isGroupingDefault: false,
    isMultivalued: null,
    isSelectable: false,
    isSelectingDefault: false,
    isSortable: false,
    isSortingDefault: false,
    operators: [],
    parent: null,
    parents: [],
    valueType: null,
    ...facts,
    name,
    note,
    oeis: oeisOf(slug),
    slug,
  };
  const strips = [
    [QueryStrip.FILTER, row.isFilterable],
    [QueryStrip.GROUP, row.isGroupable],
    [QueryStrip.SELECT, row.isSelectable],
    [QueryStrip.SORT, row.isSortable],
  ] as const;

  return {
    ...row,
    isDiscrete: row.valueType === AttributeValueType.CATEGORY,
    isNumeric: row.valueType === AttributeValueType.NUMBER,
    strips: strips.flatMap(([strip, isOffered]) => (isOffered ? [strip] : [])),
  };
};

/** One row per attribute: a number, or an attribute with listed values. */
const ATTRIBUTE_ROWS = ATTRIBUTES.map((attribute) => {
  const shared = {
    isFilterable: true,
    parents: [{ order: attribute.order, slug: attribute.root }],
  };
  if ("values" in attribute) {
    return rowOf(attribute, {
      ...shared,
      isGroupable: true,
      isMultivalued: attribute.isExclusive !== true,
      isSortable: isScale(attribute.slug),
      operators: [...CATEGORY_ATTRIBUTE_OPERATORS],
      valueType: AttributeValueType.CATEGORY,
    });
  }
  const steps = attribute.groupingSteps.flatMap((step) =>
    BUCKETS.filter(({ slug }) => slug === step),
  );

  return rowOf(attribute, {
    ...shared,
    groupingSteps: steps.map(({ name, note, slug }) => ({ name, note, slug })),
    isGroupable: steps.length > 0,
    isMultivalued: false,
    isSelectable: true,
    isSelectingDefault: attribute.isSelectingDefault === true,
    isSortable: true,
    operators: [...NUMBER_ATTRIBUTE_OPERATORS],
    valueType: AttributeValueType.NUMBER,
  });
});

/** The slugs some attribute lists. */
const LISTED: ReadonlySet<string> = new Set(
  ATTRIBUTES.flatMap((attribute) =>
    "values" in attribute ? attribute.values : [],
  ),
);

/** Each listed value's tag, in rank order, which the menus nest by. */
const VALUE_TAGS = TAGS.filter(({ slug }) => LISTED.has(slug));

// 🔑 Public Constants

/** Every value some attribute lists, once each, in rank order. */
export const VALUE_SLUGS: ReadonlySet<string> = new Set(
  VALUE_TAGS.map(({ slug }) => slug),
);

/** Every root, then every attribute, then every value. */
export const ATTRIBUTE_DEFINITIONS: readonly AttributeDefinition[] = [
  ...ROOTS.map((root) => rowOf(root, {})),
  ...ATTRIBUTE_ROWS,
  ...VALUE_TAGS.map((tag) => {
    const parents = ATTRIBUTES.flatMap((attribute) => {
      const values: readonly string[] =
        "values" in attribute ? attribute.values : [];

      return values.includes(tag.slug)
        ? [{ order: values.indexOf(tag.slug) + 1, slug: attribute.slug }]
        : [];
    });

    return rowOf(tag, {
      implies: [...(impliedOf[tag.slug] ?? [])],
      isFilterable: true,
      isSelectable: true,
      parent: parents[0]?.slug ?? null,
      parents,
    });
  }),
];

/** One row counting the numbers under each value. */
export const TAG_COUNTS_SQL = `select (count(*))::integer as "total", ${[
  ...VALUE_SLUGS,
]
  .map(
    (slug) =>
      `(count(*) filter (where n."${tagColumnOf(slug)}"))::integer as "${slug}"`,
  )
  .join(", ")}
from enumerrans_analytical.numbers as n`;

/** The one row needs no more. */
export const TAG_COUNTS_SORT = [`"total"`] as const;

/** Each bucket set's headings over every number, as its level has them. */
export const BUCKETS_SQL = `select * from (${BUCKETS.map(
  (bucket) =>
    `select '${bucket.slug}' as "set", ${bucketSlugSql(bucket)} as "slug", g."rank", g."count"
from (select ${bucketRankSql(bucket)} as "rank", (count(*))::integer as "count" from enumerrans_analytical.numbers as n group by 1) as g`,
).join("\nunion all\n")}) as b`;

/** `other` has no rank, so it ends its set. */
export const BUCKETS_SORT = [`"set"`, `"rank" is null`, `"rank"`] as const;
