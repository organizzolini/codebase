import type { EventGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { GroupingContext } from "./use-event-query-group.types";

// 🌎 Public Functions

/** The grouping with a tag or period ticked, joining its tag root's last level. */
export function addPick(
  grouping: EventGrouping,
  id: string,
  context: Readonly<GroupingContext>,
): EventGrouping {
  const root = findRoot(id, context.fields);
  const at = grouping.findLastIndex((level) => isOfRoot(level, root));

  if (root === undefined || root.id === id || at === -1) {
    return [...grouping.filter((level) => !level.includes(id)), [id]];
  }

  const joined = expandLevel(grouping[at] ?? [], context);

  return grouping.with(at, joined.includes(id) ? joined : [...joined, id]);
}

/**
 * A level's slugs as ticks: a tag root alone stands for the tags beneath it.
 */
export function expandLevel(
  level: readonly string[],
  context: Readonly<GroupingContext>,
): string[] {
  const [only, ...rest] = level;
  const root = context.fields.find((field) => field.id === only);

  return root === undefined || rest.length > 0 || root.levels.length === 0
    ? [...level]
    : context.listChildTags(root);
}

/**
 * The grouping with a pick made the innermost level, its tag root's picks moving with it.
 */
export function moveToEnd(
  grouping: EventGrouping,
  id: string,
  context: Readonly<GroupingContext>,
): EventGrouping {
  const root = findRoot(id, context.fields);

  // A period, or a root itself, is a level of its own.
  if (root === undefined || root.id === id) {
    const others = grouping.filter(
      (level) => !isOfRoot(level, root) && !level.includes(id),
    );

    return [...others, [id]];
  }

  const kept: (readonly string[])[] = [];
  const picks: string[] = [];

  for (const level of grouping) {
    if (isOfRoot(level, root)) {
      for (const slug of expandLevel(level, context)) {
        if (slug !== id && !picks.includes(slug)) picks.push(slug);
      }
    } else {
      kept.push(level);
    }
  }

  return [...kept, [...picks, id]];
}

/** The grouping without a tag or period, emptied levels going. */
export function removePick(
  grouping: EventGrouping,
  id: string,
  context: Readonly<GroupingContext>,
): EventGrouping {
  const left: (readonly string[])[] = [];

  for (const level of grouping) {
    const picks = level.includes(id) ? level : expandLevel(level, context);
    const next = picks.includes(id)
      ? picks.filter((slug) => slug !== id)
      : level;

    if (next.length > 0) left.push(next);
  }

  return left;
}

/** The grouping as the link takes it: none for every tag root. */
export function toLinkGrouping(
  grouping: EventGrouping,
  fields: readonly EventGroupField[],
): EventGrouping {
  return JSON.stringify(grouping) === JSON.stringify(toRootGrouping(fields))
    ? []
    : grouping;
}

/**
 * Every tag root as a level of its own, in order: the grouping a link naming none stands for.
 */
export function toRootGrouping(fields: readonly EventGroupField[]): string[][] {
  const grouping: string[][] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const field of fields) {
    if (!field.isDerived) grouping.push([field.id]);
  }

  return grouping;
}

// 🔏 Private Functions

/**
 * The tag root a slug is, or lies beneath; none for a date group.
 */
function findRoot(
  slug: string,
  fields: readonly EventGroupField[],
): EventGroupField | undefined {
  return fields.find(
    (field) =>
      !field.isDerived &&
      (field.id === slug || field.values.some((value) => value.id === slug)),
  );
}

/** Whether every slug of a level is its tag root's own. */
function isOfRoot(
  level: readonly string[],
  root: EventGroupField | undefined,
): boolean {
  return (
    root !== undefined &&
    level.every(
      (slug) =>
        slug === root.id || root.values.some((value) => value.id === slug),
    )
  );
}
