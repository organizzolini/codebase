import { z } from "zod";

import { toMetricSlug } from "../../../components/layouts/metrics/metrics.utilities";
import { TAG_OPERATORS } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { MAXIMUM_GROUP_DEPTH } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";

// 🔐 Private Constants

// A depth out of range is forgotten rather than the level dropped: the
// level's depth is brought within its root's tree once the tree is read.
const groupDepthSchema = z.number().int().min(1).max(MAXIMUM_GROUP_DEPTH);

const filterValueSchema = z.union([
  z.array(z.union([z.null(), z.number(), z.string()])),
  z.null(),
  z.number(),
  z.string(),
]);

const filterRuleSchema = z.object({
  id: z.string(),
  negated: z.boolean().optional(),
  operator: z.string(),
  path: z.array(z.string()),
  type: z.literal("rule"),
  value: filterValueSchema.optional(),
});

// 🔑 Public Constants

/** The id prefix of a filter rule mirroring a Group level's tags. */
export const GROUP_RULE_PREFIX = "group:";

/** The operators a Group-owned rule may carry, older links included. */
export const OWNED_OPERATORS: ReadonlySet<string> = new Set([
  TAG_OPERATORS.hasAnyOf,
  TAG_OPERATORS.isAnyOf,
]);

export const levelsSchema = z.array(z.unknown());

export const groupLevelSchema = z.object({
  depth: z
    .unknown()
    .transform((depth) => groupDepthSchema.safeParse(depth).data)
    .optional(),
  field: z.string().min(1),
  // The tag whose children the level groups by; anything but an id is
  // forgotten, which groups by the root's own.
  parent: z
    .unknown()
    .transform((parent) => z.string().min(1).safeParse(parent).data)
    .optional(),
  // Anything but a list of ids is forgotten, like a depth out of range.
  tags: z
    .unknown()
    .transform((tags) => z.array(z.string()).safeParse(tags).data)
    .optional(),
});

export const filterGroupSchema = z.object({
  combinator: z.enum(["and", "or"]),
  id: z.string(),
  get rules() {
    return z.array(z.union([filterRuleSchema, filterGroupSchema]));
  },
  type: z.literal("group"),
});

export const groupSortSchema = z.object({
  direction: z.enum(["asc", "desc"]),
  // A saved link's `first` is read as `start`: the API's sort keys have no `first`.
  key: z
    .enum([
      "count",
      "duration",
      "end",
      "first",
      "metric",
      "name",
      "order",
      "start",
      "tag",
    ])
    .transform((key) => (key === "first" ? "start" : key)),
  // The metric a `metric` sort orders by, an old name read as its slug; anything but a slug is forgotten.
  metric: z
    .unknown()
    .transform((metric) => toMetricSlug(metric))
    .optional(),
  // The tag a `tag` sort ranks by; anything but an id is forgotten.
  tag: z
    .unknown()
    .transform((tag) => z.string().min(1).safeParse(tag).data)
    .optional(),
});

export const groupSortsSchema = z.array(groupSortSchema);

export const columnsSchema = z.array(z.string().min(1));
