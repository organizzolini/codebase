import { z } from "zod";

import { capOpenGroups } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities";
import { addCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { SKYFIELD_KEYS } from "../../../../../../../../../skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.constants";
import { findUnofferedPeriod } from "../../../../../../../../hooks/use-group-query/event-group-layouts.utilities";
import {
  COMPARISONS,
  displaySchema,
  groupSchema,
  MAXIMUM_DAYS,
  sortSchema,
} from "../../../../../../../../query-string.constants";
import { readDates } from "../../../../../../../date-facet/date-facet.utilities";
import { FOLDABLE_STRIPS } from "../../../../../../../query-strip/query-strip.constants";
import { parseLayoutName } from "../../layout-names.utilities";

import type { FilterRule } from "../../../../../../../../../calendar-frame/events-api.types";
import type { FoldableStrip } from "../../../../../../../query-strip/query-strip.types";
import type { LayoutName } from "../../layout-names.types";

// 🔐 Private Constants

const filterRuleSchema = z.strictObject({
  field: z.string().min(1),
  negated: z.boolean().optional(),
  operator: z.enum([
    "CONTAINS",
    "IS_ANY_OF",
    "IS_NONE_OF",
    "NOT_CONTAINS",
    ...COMPARISONS,
  ]),
  values: z.array(z.string().min(1)),
});

const OPPOSITES: Readonly<Record<string, FilterRule["operator"]>> = {
  CONTAINS: "NOT_CONTAINS",
  IS_ANY_OF: "IS_NONE_OF",
  IS_NONE_OF: "IS_ANY_OF",
  NOT_CONTAINS: "CONTAINS",
};

/** The fields whose values are counted and ordered, never negated. */
const COUNTED: ReadonlySet<string> = new Set([
  "date",
  "duration-minutes",
  "hour",
]);

const TWO_ENDED: ReadonlySet<string> = new Set(["BETWEEN", "NOT_BETWEEN"]);

/** Each value a field takes; a tag root, any tag key. */
const VALUE_SCHEMAS: Readonly<Record<string, z.ZodType>> = {
  date: z.iso.date(),
  "duration-minutes": z.coerce.number().min(0),
  hour: z.coerce.number().int().min(0).max(24),
  weekday: z.string().regex(/^[0-6]$/u),
};

/** The link's `filter`: rules in the API's shape. */
export const filterSchema = z
  .array(filterRuleSchema)
  .superRefine((rules, context) => {
    for (const [index, rule] of rules.entries()) {
      const message = findRuleFault(rule);

      if (message !== undefined) {
        context.addIssue({ code: "custom", message, path: [index] });
      }
    }

    if (rules.filter(({ field }) => field === "date").length > 1) {
      context.addIssue({ code: "custom", message: "One date rule at most." });
    }
  })
  // `negated` is read as the opposite operator, and never written.
  .transform((rules) => {
    const read: z.infer<typeof filterRuleSchema>[] = [];

    for (const { negated, operator, ...rule } of rules) {
      read.push({
        ...rule,
        operator:
          negated === true ? (OPPOSITES[operator] ?? operator) : operator,
      });
    }

    return read;
  });

const skySearchValueSchema = z.union([z.boolean(), z.number(), z.string()]);

/**
 * A key read with a parser: what does not parse is forgotten, so a stale link still opens.
 */
function forgiving<Output>(
  parse: (value: unknown) => Output | undefined,
): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined>>> {
  return z
    .unknown()
    .transform((value) => parse(value))
    .optional();
}

// A whole number of at least one, a number or its text.
const positiveInteger = forgiving((value) => {
  const number = typeof value === "string" ? Number(value) : value;

  return typeof number === "number" && Number.isInteger(number) && number >= 1
    ? number
    : undefined;
});

const layoutShape = {
  display: displaySchema.optional(),
  layout: forgiving(parseLayoutName),
};

const queryShape = {
  filter: filterSchema.optional(),
  fold: forgiving((value) => toFoldSearch(parseFoldedStrips(value))),
  group: groupSchema.optional(),
  limit: positiveInteger,
  // The ids of the groups open in the table, timeline and totals; a group's parent is open too.
  open: forgiving((value) => {
    const ids = z
      .array(z.string().min(1))
      .safeParse(Array.isArray(value) ? value : [value]).data;

    // A link naming more is cut to the most the table keeps, not refused.
    return ids === undefined || ids.length === 0
      ? undefined
      : capOpenGroups(ids);
  }),
  page: positiveInteger,
  // Column names, tag keys and metric slugs, first first.
  select: z.array(z.string().min(1)).min(1).optional(),
  sort: sortSchema.optional(),
};

const skyShape = Object.fromEntries(
  SKYFIELD_KEYS.map((key) => [
    key,
    forgiving((value) => skySearchValueSchema.safeParse(value).data),
  ]),
);

// 🔑 Public Constants

/**
 * The layout's keys alone.
 */
export const layoutSearchSchema = z.object(layoutShape);

/**
 * The three search keys a view link sets.
 */
export const viewSearchSchema = z.object({
  filter: queryShape.filter,
  group: queryShape.group,
  sort: queryShape.sort,
});

/** The filter, grouping and sort parameters a view link sets. */
export type ViewSearch = z.infer<typeof viewSearchSchema>;

/**
 * The calendar's own keys, without the backdrop's.
 */
export const pageSearchSchema = z.object({ ...layoutShape, ...queryShape });

/**
 * Every search key, old `sky` spellings included.
 */
export const calendarSearchSchema = z.preprocess(
  (search) => withOldSkyKeys(search),
  z
    .object({ ...layoutShape, ...queryShape, ...skyShape })
    // A link's layout cannot draw every period; a layout change drops them.
    .refine(
      ({ group, layout }) => findUnofferedPeriod(group, layout) === undefined,
      { message: "The layout does not offer this period.", path: ["group"] },
    )
    .refine(({ filter, layout }) => isDrawnSpan(filter, layout), {
      message: `This layout shows at most ${String(MAXIMUM_DAYS)} days.`,
      path: ["filter"],
    }),
);

// 🌎 Public Functions

/**
 * The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other value, give none.
 */
export function parseFoldedStrips(value: unknown): FoldableStrip[] {
  const names = new Set(
    (typeof value === "string" ? value.split(",") : []).map((name) =>
      name.trim(),
    ),
  );

  return FOLDABLE_STRIPS.filter((strip) => names.has(strip));
}

/**
 * The link's value for the folded strips; none when none are folded.
 */
export function toFoldSearch(
  strips: readonly FoldableStrip[],
): string | undefined {
  return strips.length === 0 ? undefined : strips.join(",");
}

// 🔏 Private Functions

/** Why the number of a rule's values is wrong, or nothing: a number or date takes its operator's, unless unfinished. */
function findCountFault({
  field,
  operator,
  values,
}: z.infer<typeof filterRuleSchema>): string | undefined {
  if (field === "text") {
    return values.length > 1 ? "text takes one value." : undefined;
  }

  const isUnfinished = values.length === 0 && field !== "date";

  if (isUnfinished || !COUNTED.has(field)) return undefined;

  const count = TWO_ENDED.has(operator) ? 2 : 1;

  return values.length === count
    ? undefined
    : `${operator} takes ${String(count)}.`;
}

/** Why a rule's two ends are the wrong way round, or nothing. */
function findOrderFault({
  field,
  values,
}: z.infer<typeof filterRuleSchema>): string | undefined {
  const [first = "", last = first] = values;
  const isReversed =
    field === "date"
      ? first > last
      : COUNTED.has(field) && Number(first) > Number(last);

  return isReversed ? `${field} runs backwards.` : undefined;
}

/** Why a rule is none the strips can draw, or nothing. */
function findRuleFault(
  rule: z.infer<typeof filterRuleSchema>,
): string | undefined {
  const { field, negated, operator, values } = rule;
  const schema = VALUE_SCHEMAS[field];

  if (!toOperators(field).includes(operator)) {
    return `${field} takes no ${operator}.`;
  }

  if (negated !== undefined && COUNTED.has(field)) {
    return `${field} is never negated.`;
  }

  if (values.some((value) => schema?.safeParse(value).success === false)) {
    return `Not a value of ${field}: ${values.join(", ")}.`;
  }

  return findCountFault(rule) ?? findOrderFault(rule);
}

/**
 * Whether a layout can draw the days a filter names: the table, Charts and Totals a year at most.
 */
function isDrawnSpan(
  filter: readonly FilterRule[] | undefined,
  layout: LayoutName | undefined,
): boolean {
  const dates = readDates(filter);
  const isLimited =
    layout === "table" || layout === "charts" || layout === "totals";

  return (
    !isLimited ||
    dates === undefined ||
    addCalendarDays(dates[0], MAXIMUM_DAYS) > dates[1]
  );
}

/** The operators a field takes. */
function toOperators(field: string): readonly string[] {
  if (field === "hour" || field === "duration-minutes") return COMPARISONS;

  if (field === "date") return ["BETWEEN"];

  return field === "text"
    ? ["CONTAINS", "NOT_CONTAINS"]
    : ["IS_ANY_OF", "IS_NONE_OF"];
}

/**
 * The search with each old `sky` key's value under its `skyfield` key, unless that already holds one.
 */
function withOldSkyKeys(search: unknown): unknown {
  if (typeof search !== "object" || search === null) {
    return search;
  }

  const old: Record<string, unknown> = { ...search };
  const next = { ...old };

  for (const key of SKYFIELD_KEYS) {
    const fallback = old[key.replace(/^skyfield/u, "sky")];

    if (
      fallback !== undefined &&
      !skySearchValueSchema.safeParse(old[key]).success
    ) {
      next[key] = fallback;
    }
  }

  return next;
}
