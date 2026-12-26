import { z } from "zod";

import { isRelativePeriod, RELATIVE_PERIODS } from "@codebase/presentation";

import { MAXIMUM_OPEN_GROUPS } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.constants";
import { addCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { parseSkyfieldTarget } from "../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import { COLOR_DIGITS_PATTERN } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import {
  DATE_FIELD,
  displaySchema,
  FOLDABLE_STRIPS,
  groupingSchema,
  MAXIMUM_DAYS,
  MAXIMUM_ENTRIES,
  PAGE_SIZES,
  sortSchema,
} from "../../../../query-string.constants";
import { findUnofferedPeriod } from "../../../use-group-query/event-group-layouts.utilities";
import { PERIODS_BY_SLUG } from "../../../use-group-query/event-groups.constants";
import { layoutNameSchema } from "../../layout-names.constants";
import { isYearBounded } from "../../layout-names.utilities";
import { readDates } from "../use-layout/date-rules.utilities";

import type { SKYFIELD_KEYS } from "../../../../../skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.constants";
import type { LayoutName } from "../../layout-names.types";
import type { CalendarSearch } from "./calendar-search.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🔐 Private Constants

/** A number as the API's filter reads it. */
const NUMBER_PATTERN = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*$/iu;

/** The comparisons of a number, which the strips write with its values. */
const COMPARISONS = [
  "AT_LEAST",
  "AT_MOST",
  "BETWEEN",
  "GREATER_THAN",
  "LESS_THAN",
] as const;

/** The comparisons over picked values. */
const PICKING = ["ALL_OF", "ANY", "IS"] as const;

const PICKING_SET: ReadonlySet<string> = new Set(PICKING);

const filterRuleSchema = z.strictObject({
  either: z.string().min(1).optional(),
  field: z.string().min(1),
  negated: z.boolean().optional(),
  operator: z.enum(["CONTAINS", ...PICKING, ...COMPARISONS]),
  // Blank only where a between has that end open.
  values: z.array(z.string()).max(MAXIMUM_ENTRIES),
});

/** The fields whose values may be numbers compared and ordered. */
const COUNTED: ReadonlySet<string> = new Set(["date", "duration", "hour"]);

/** Operators by field; attributes and roots take picking ones. */
const FIELD_OPERATORS: Readonly<Record<string, readonly string[]>> = {
  date: ["BETWEEN"],
  duration: [...PICKING, ...COMPARISONS],
  hour: ["ANY", "IS", ...COMPARISONS],
  text: ["CONTAINS"],
  weekday: ["ANY", "IS"],
};

/** Each value a field takes; an attribute root, any attribute key. */
const VALUE_SCHEMAS: Readonly<Record<string, z.ZodType>> = {
  date: z.union([z.iso.date(), z.enum(RELATIVE_PERIODS)]),
  hour: z.string().regex(NUMBER_PATTERN),
  text: z.string().regex(/\S/u),
  weekday: z.string().regex(/^weekday-[0-6]$/u),
};

/** The link's filter rules: the shared language's, one the days. */
const rulesSchema = z
  .array(filterRuleSchema)
  .max(MAXIMUM_ENTRIES)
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
  // A rule that is not negated says nothing about it.
  .transform((rules) => {
    const read: z.infer<typeof filterRuleSchema>[] = [];

    for (const { negated, ...rule } of rules) {
      read.push(negated === true ? { ...rule, negated } : rule);
    }

    return read;
  });

/** The link's `filtering`, as the shared strips hold it. */
export const filteringSchema = z.strictObject({ rules: rulesSchema });

/** The link's `selecting`: columns and attributes, apart from metrics. */
const selectingSchema = z
  .strictObject({
    attributes: z.array(z.string().min(1)),
    metrics: z.array(z.string().min(1)).min(1).optional(),
  })
  .refine(
    ({ attributes, metrics }) => attributes.length > 0 || metrics !== undefined,
    "Name a column, attribute or metric.",
  );

// A finite number in a range, as the sky reads it.
const between = (minimum: number, maximum: number): z.ZodNumber =>
  z.number().min(minimum).max(maximum);

// A positive number no larger than this.
const upTo = (maximum: number): z.ZodNumber =>
  z.number().positive().max(maximum);

const colorSchema = z.string().regex(COLOR_DIGITS_PATTERN);

const focusSchema = z
  .string()
  .refine(
    (value) => parseSkyfieldTarget(value) !== undefined,
    "Not a star, body, constellation or aspect the sky can look at.",
  );

/** Each backdrop key's value, of the type and range the sky reads. */
const SKYFIELD_SHAPE = {
  skyfield: z.literal("off"),
  "skyfield.altBottom": between(-90, 90),
  "skyfield.bottom": colorSchema,
  "skyfield.boundaries": z.boolean(),
  "skyfield.boundaryColor": colorSchema,
  "skyfield.boundaryOpacity": between(0, 1),
  "skyfield.boundaryWidth": between(0, 10),
  "skyfield.constellationCards": z.boolean(),
  "skyfield.constellations": z.string(),
  "skyfield.debug": z.boolean(),
  "skyfield.ecliptic": z.boolean(),
  "skyfield.eclipticColor": colorSchema,
  "skyfield.eclipticOpacity": between(0, 1),
  "skyfield.eclipticWidth": between(0, 10),
  "skyfield.focus": focusSchema,
  "skyfield.lat": between(-90, 90),
  "skyfield.lineColor": colorSchema,
  "skyfield.lineOpacity": between(0, 1),
  "skyfield.lines": z.boolean(),
  "skyfield.lineWidth": between(0, 10),
  "skyfield.lon": between(-360, 360),
  "skyfield.maxMag": between(-2, 12),
  "skyfield.opacity": between(0, 1),
  "skyfield.pixelsPerSecond": upTo(1000),
  "skyfield.signPie": z.boolean(),
  "skyfield.starCards": z.boolean(),
  "skyfield.stars": z.boolean(),
  "skyfield.starScale": upTo(10),
  "skyfield.top": colorSchema,
  "skyfield.vFov": upTo(450),
} satisfies Record<(typeof SKYFIELD_KEYS)[number], z.ZodType>;

const pageShape = {
  display: displaySchema,
  filtering: filteringSchema,
  folded: z.array(z.enum(FOLDABLE_STRIPS)),
  grouping: groupingSchema,
  layout: layoutNameSchema,
  // The ids of the groups open in the table, timeline and totals; a group's parent is open too.
  open: z.array(z.string().min(1)).min(1).max(MAXIMUM_OPEN_GROUPS),
  // The page of the table's top-level rows, and how many a page holds.
  pagination: z.strictObject({
    page: z.number().int().min(1),
    size: z.literal(PAGE_SIZES),
  }),
  selecting: selectingSchema,
  sorting: z.strictObject({ levels: sortSchema }),
};

// 🔑 Public Constants

/**
 * Every search key, strictly read.
 */
export const calendarSearchSchema = z
  .strictObject({ ...pageShape, ...SKYFIELD_SHAPE })
  .partial()
  .superRefine((search, context) => {
    for (const { message, path } of findLayoutFaults(search)) {
      context.addIssue({ code: "custom", message, path: [path] });
    }
  });

// 🔏 Private Functions

/** Why the number of a rule's values is wrong, or nothing: a number or date takes its operator's, unless unfinished. */
function findCountFault(
  rule: z.infer<typeof filterRuleSchema>,
): string | undefined {
  const { field, operator, values } = rule;

  if (field === "text") {
    return values.length > 1 ? "text takes one value." : undefined;
  }

  const count = operator === "BETWEEN" ? 2 : 1;

  return !isCounted(rule) || values.length === count
    ? undefined
    : `${operator} takes ${String(count)}.`;
}

/** Why the days are no plain rule of their own, or nothing. */
function findDateRuleFault({
  either,
  field,
  negated,
}: z.infer<typeof filterRuleSchema>): string | undefined {
  if (field !== DATE_FIELD) return undefined;

  // The days shown bound the whole read, so they are no alternative.
  if (either !== undefined) return `${field} is never an alternative.`;

  return negated === undefined ? undefined : `${field} is never negated.`;
}

/** Why a rule holds the wrong number of values: the days are one word or two dates. */
function findDaysFault(
  rule: z.infer<typeof filterRuleSchema>,
): string | undefined {
  const { field, values } = rule;
  const isWord =
    field === "date" && values.some((value) => isRelativePeriod(value));

  if (!isWord) return findCountFault(rule);

  return values.length === 1 ? undefined : "A period stands alone.";
}

/** What the link holds that its layout cannot draw. */
function findLayoutFaults({
  filtering,
  grouping,
  layout,
}: Readonly<Pick<CalendarSearch, "filtering" | "grouping" | "layout">>): {
  message: string;
  path: string;
}[] {
  const faults: { message: string; path: string }[] = [];
  const levels = grouping?.levels;
  const isDated = levels?.some(
    (slug) => PERIODS_BY_SLUG.get(slug) !== undefined,
  );
  // A link naming no layout opens on the screen's, which may draw no date group.
  const isUnoffered =
    layout === undefined
      ? isDated === true
      : findUnofferedPeriod(levels, layout) !== undefined;

  if (isUnoffered) {
    faults.push({
      message: "The layout does not offer this period.",
      path: "grouping",
    });
  }

  if (!isDrawnSpan(filtering?.rules, layout)) {
    faults.push({
      message: `This layout shows at most ${String(MAXIMUM_DAYS)} days.`,
      path: "filtering",
    });
  }

  return faults;
}

/** Why a rule's two ends are the wrong way round, or nothing. */
function findOrderFault({
  field,
  operator,
  values,
}: z.infer<typeof filterRuleSchema>): string | undefined {
  const [first = "", last = first] = values;
  const isReversed =
    field === "date"
      ? first > last
      : operator === "BETWEEN" &&
        first !== "" &&
        last !== "" &&
        Number(first) > Number(last);

  return isReversed ? `${field} runs backwards.` : undefined;
}

/** Why a rule is none the strips can draw, or nothing. */
function findRuleFault(
  rule: z.infer<typeof filterRuleSchema>,
): string | undefined {
  const { field, operator } = rule;

  if (!(FIELD_OPERATORS[field] ?? PICKING).includes(operator)) {
    return `${field} takes no ${operator}.`;
  }

  const fault = findDateRuleFault(rule) ?? findValueFault(rule);

  return fault ?? findDaysFault(rule) ?? findOrderFault(rule);
}

/** Why a rule's values are none its field takes, or nothing. */
function findValueFault({
  field,
  operator,
  values,
}: z.infer<typeof filterRuleSchema>): string | undefined {
  // A duration's picked values are its units; compared, it takes minutes.
  const isCompared = field === "duration" && !PICKING_SET.has(operator);
  const schema = isCompared ? VALUE_SCHEMAS["hour"] : VALUE_SCHEMAS[field];
  const isRange = operator === "BETWEEN" && field !== "date";
  const isWrong = values.some((value) =>
    value.trim() === "" ? !isRange : schema?.safeParse(value).success === false,
  );

  return isWrong ? `Not a value of ${field}: ${values.join(", ")}.` : undefined;
}

/** Whether a rule holds values that are counted: finished ones of a number or date, compared. */
function isCounted({
  field,
  operator,
  values,
}: z.infer<typeof filterRuleSchema>): boolean {
  const isUnfinished = values.length === 0 && field !== "date";

  return !isUnfinished && COUNTED.has(field) && !PICKING_SET.has(operator);
}

/**
 * Whether a layout can draw the days a filter names: the table, Charts and Totals a year at most.
 */
function isDrawnSpan(
  rules: readonly QueryFilterRule[] | undefined,
  layout: LayoutName | undefined,
): boolean {
  const dates = readDates(rules);

  return (
    !isYearBounded(layout) ||
    dates === undefined ||
    addCalendarDays(dates[0], MAXIMUM_DAYS) > dates[1]
  );
}
