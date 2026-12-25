import { cn } from "cn";
import { Fragment, useEffect, useRef as useReference } from "react";

import { indexAttributes } from "../../../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import { toLevels } from "../../../../../facet-actions/facet-actions.utilities";

import { DateRow } from "./components/date-row/date-row";
import { PickedFacet } from "./components/picked-facet/picked-facet";

import type { QueryState } from "../../../../../../query-bar.types";
import type { AttributeStrip } from "../../../../../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  SheetPick,
} from "../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's picks, and what their names, operators and values do. */
export interface PickedListProperties extends Pick<
  QuerySheetBinding,
  | "attributes"
  | "date"
  | "limits"
  | "onChange"
  | "onCollapseAll"
  | "onExpandAll"
  | "query"
> {
  className?: string | undefined;
  /** The "or" edited, whose parts alone are listed. */
  either?: string | undefined;
  onOr: (either: string, field: string) => void;
  /** Told of a filter's values pressed, and the "or" they are part of. */
  onValues: (field: string, either: string | undefined) => void;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders what is picked in order: names open actions, beside operators and values, the parts of an "or" together.
 */
export function PickedList(
  properties: Readonly<PickedListProperties>,
): ReactNode {
  const { attributes, className = "bg-muted/30 mb-2 rounded-lg border" } =
    properties;
  const { date, either, limits, onChange, query, strip } = properties;

  // 🪝 Hooks
  const list = useReference<HTMLElement>(null);
  /** The facet the focus goes to once the query chosen on changes. */
  const pending = useReference<null | {
    from: QueryState;
    selector: string;
  }>(null);
  /** The fields of the "or" edited when last drawn. */
  const scoped = useReference<readonly string[]>([]);

  // 🏗 Setup
  const index = indexAttributes(attributes);
  const rules =
    strip === "filter"
      ? (query.filtering?.rules ?? [])
      : toLevels(query, strip);
  const groups = toGroups(toPicks(rules), either);
  /** The picks in the order drawn. */
  const drawn = groups.flatMap(({ picks }) => picks);
  const isDated =
    strip === "filter" && either === undefined && date !== undefined;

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
      className={cn(className, groups.length === 0 && !isDated && "hidden")}
      data-testid="picked-list"
    >
      {isDated ? (
        <li className="border-b last:border-b-0">
          <DateRow date={date} />
        </li>
      ) : null}
      {groups.map(({ key, picks }) => (
        <li
          key={key}
          className="border-b px-2 last:border-b-0"
        >
          {picks.map((pick, part) => (
            <Fragment key={pick.key}>
              {part === 0 ? null : (
                <span className="text-primary block text-sm font-semibold">
                  or
                </span>
              )}
              <PickedFacet
                attributes={attributes}
                index={index}
                limits={limits}
                onChange={onChange}
                onCollapseAll={properties.onCollapseAll}
                onExpandAll={properties.onExpandAll}
                onOnly={() => {
                  const selector = `[data-field="${pick.field}"]`;

                  pending.current = { from: query, selector };
                }}
                onOr={properties.onOr}
                onRemove={() => {
                  const selector = toNext(drawn, pick);

                  pending.current = { from: query, selector };
                }}
                onValues={properties.onValues}
                pick={pick}
                query={query}
                strip={strip}
              />
            </Fragment>
          ))}
        </li>
      ))}
    </ul>
  );
}

// 🔏 Private Functions

/** The picks, with the parts of each "or" where its first one is. */
function toGroups(
  picks: readonly SheetPick[],
  only: string | undefined,
): { key: string; picks: SheetPick[] }[] {
  const groups = new Map<string, SheetPick[]>();

  for (const pick of picks) {
    if (only !== undefined && pick.either !== only) continue;

    const key = pick.either === undefined ? pick.key : `or:${pick.either}`;
    groups.set(key, [...(groups.get(key) ?? []), pick]);
  }

  const listed: { key: string; picks: SheetPick[] }[] = [];

  for (const [key, held] of groups) listed.push({ key, picks: held });

  return listed;
}

/** The one drawn next, or before, by its place once a pick is removed. */
function toNext(drawn: readonly SheetPick[], removed: SheetPick): string {
  const place = drawn.indexOf(removed);
  const next = drawn[place + 1] ?? drawn[place - 1];
  const at = next?.at ?? -1;

  return `[data-at="${at > removed.at ? at - 1 : at}"]`;
}

/** Each rule or level as a pick, keyed so that moving keeps it. */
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
