import { cn } from "cn";
import { Fragment, useEffect, useRef as useReference } from "react";

import { useAttributePicks } from "../../../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks";

import { DateRow } from "./components/date-row/date-row";
import { PickedFacet } from "./components/picked-facet/picked-facet";

import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  QueryFacetModel,
  QueryJoinWord,
} from "../../../../../../../query-strip/query-strip.types";
import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../../../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  SheetPick,
} from "../../../../query-sheet.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip's picks, and what their names, operators and values do. */
export interface PickedListProperties extends Pick<
  QuerySheetBinding,
  | "canCollapse"
  | "canExpand"
  | "date"
  | "hint"
  | "limits"
  | "locked"
  | "onChange"
  | "onCollapseAll"
  | "onExpandAll"
  | "query"
  | "toIcon"
> {
  className?: string | undefined;
  /** The "or" edited, whose parts alone are listed. */
  either?: string | undefined;
  index: AttributeIndex;
  onOr: (either: string, field: string) => void;
  /** Told of a filter's values pressed, and the "or" they are part of. */
  onValues: (either: string | undefined, field: string) => void;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders what is picked in order: names open actions, beside operators and values, the parts of an "or" together.
 */
export function PickedList(
  properties: Readonly<PickedListProperties>,
): ReactNode {
  const {
    className = "bg-muted/30 mb-2 rounded-lg border",
    date,
    either,
    hint,
    locked,
    ...shared
  } = properties;
  const { query, strip } = shared;

  // 🪝 Hooks
  const { toFacets } = useAttributePicks();
  const list = useReference<HTMLElement>(null);
  /** The facet the focus goes to once the query chosen on changes. */
  const pending = useReference<null | {
    from: QueryState;
    selector: string;
  }>(null);
  /** The fields of the "or" edited when last drawn. */
  const scoped = useReference<readonly string[]>([]);

  // 🏗 Setup
  const rules =
    strip === "filter"
      ? (query.filtering?.rules ?? [])
      : toFacets(query, strip);
  const groups = toGroups(rules, either);
  /** The picks in the order drawn. */
  const drawn = groups.flatMap(({ picks }) => picks);
  /** Words, not plain lines, part the filters. */
  const isParted = strip === "filter" && either === undefined;
  const isDated = isParted && date !== undefined;
  const { after = [], before = [] } = (strip === "group" && locked) || {};
  const said = strip === "group" ? hint : undefined;
  const isEmpty =
    groups.length + after.length + before.length === 0 && said === undefined;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const shown = list.current;
    const search = shown
      ?.closest('[data-testid="sheet-attributes"]')
      ?.querySelector<HTMLElement>('[role="combobox"]');
    const from = pending.current;
    const left = scoped.current;

    scoped.current =
      either === undefined
        ? []
        : drawn.map(({ field }) => `[data-field="${field}"]`);

    const chosen = from !== null && from.from !== query ? from : undefined;
    let selector = chosen?.selector;

    if (chosen) pending.current = null;
    else if (either === undefined && left.length > 0) {
      selector = `:is(${left.join(",")})`;
    }

    if (selector === undefined) return;

    requestAnimationFrame(() => {
      const held = document.activeElement;
      const isLost =
        held === document.body || held?.getAttribute("role") === "dialog";

      if (!chosen && !isLost) return;

      const name = shown?.querySelector<HTMLElement>(`[data-name]${selector}`);

      (name ?? search)?.focus();
    });
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ul
      ref={(element) => {
        list.current = element;
      }}
      aria-label="Picked"
      className={cn(className, isEmpty && !isDated && "hidden")}
      data-testid="picked-list"
    >
      <PickedNotes
        date={isDated ? date : undefined}
        said={said}
      />
      {before.map((facet) => toLocked(facet))}
      {groups.map(({ key, picks }, place) => (
        <li
          key={key}
          className={cn("px-2", !isParted && "border-b last:border-b-0")}
        >
          {isParted && (place > 0 || isDated) ? <JoinWord word="and" /> : null}
          {picks.map((pick, part) => (
            <Fragment key={pick.key}>
              {part === 0 ? null : <JoinWord word="or" />}
              <PickedFacet
                {...shared}
                onOnly={() => {
                  const selector = `[data-field="${pick.field}"]`;

                  pending.current = { from: query, selector };
                }}
                onRemove={() => {
                  const selector = toNext(drawn, pick);

                  pending.current = { from: query, selector };
                }}
                pick={pick}
              />
            </Fragment>
          ))}
        </li>
      ))}
      {after.map((facet) => toLocked(facet))}
    </ul>
  );
}

// 🔏 Private Functions

/** The word that joins two filters, on the line between them. */
function JoinWord({ word }: Readonly<{ word: QueryJoinWord }>): ReactNode {
  return (
    <span
      className="flex items-center px-2 before:border-border after:border-border before:flex-1 before:border-t after:flex-1 after:border-t"
      data-testid="join-word"
    >
      <span className="rounded-md border px-2 py-0.5 text-xs font-medium uppercase">
        {word}
      </span>
    </span>
  );
}

/** What leads the picks: the days shown, and the strip's hint. */
function PickedNotes({
  date,
  said,
}: Readonly<{
  date: PickedListProperties["date"];
  said: string | undefined;
}>): ReactNode {
  return (
    <>
      {date === undefined ? null : (
        <li>
          <DateRow date={date} />
        </li>
      )}
      {said === undefined ? null : (
        <li className="text-muted-foreground border-b px-2 py-2 text-xs last:border-b-0">
          {said}
        </li>
      )}
    </>
  );
}

/** The picks, with the parts of each "or" where its first one is. */
function toGroups(
  rules: readonly { either?: string | undefined; field: string }[],
  only: string | undefined,
): { key: string; picks: SheetPick[] }[] {
  const groups = new Map<string, SheetPick[]>();

  for (const pick of toPicks(rules)) {
    if (only !== undefined && pick.either !== only) continue;

    const key = pick.either === undefined ? pick.key : `or:${pick.either}`;
    groups.set(key, [...(groups.get(key) ?? []), pick]);
  }

  const listed: { key: string; picks: SheetPick[] }[] = [];

  for (const [key, held] of groups) listed.push({ key, picks: held });

  return listed;
}

/** A facet the page sets, which nothing here changes, and why. */
function toLocked({ key, label, lockedReason }: QueryFacetModel): ReactElement {
  return (
    <li
      key={key}
      className="flex min-h-11 flex-wrap items-center gap-x-2 border-b px-2 last:border-b-0"
    >
      <span>{label}</span>
      <span className="text-muted-foreground text-xs">{lockedReason}</span>
    </li>
  );
}

/** The one drawn next, or before, by its place once a pick is removed. */
function toNext(drawn: readonly SheetPick[], removed: SheetPick): string {
  const place = drawn.indexOf(removed);
  const next = drawn[place + 1] ?? drawn[place - 1];
  const at = next?.at ?? -1;

  return `[data-at="${at > removed.at ? at - 1 : at}"]`;
}

/** Each rule or facet as a pick, keyed so that moving keeps it. */
function toPicks(
  rules: readonly { either?: string | undefined; field: string }[],
): SheetPick[] {
  const picks: SheetPick[] = [];
  const seen = new Map<string, number>();

  for (const [at, { either, field }] of rules.entries()) {
    const name = `${either ?? ""}/${field}`;
    const count = seen.get(name) ?? 0;

    seen.set(name, count + 1);
    picks.push({ at, either, field, key: `${name}/${count}` });
  }

  return picks;
}
