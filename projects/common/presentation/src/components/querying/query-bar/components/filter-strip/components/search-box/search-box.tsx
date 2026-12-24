import { Input } from "../../../../../../ui/input";
import {
  SEARCH_EITHER,
  VALUE_MAXIMUM_LENGTH,
} from "../../../../query-bar.constants";
import { countFilterNodes, setSlice } from "../../../../query-bar.utilities";
import { toFilterLimit } from "../../filter-strip.utilities";
import { toEditedValues } from "../text-panel/text-panel.utilities";

import { useSearchText } from "./hooks/use-search-text/use-search-text";

import type {
  QueryBarStripProperties,
  QueryFilterRule,
  QuerySearchWay,
} from "../../../../query-bar.types";
import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The query, and every way the box searches. */
export interface SearchBoxProperties extends QueryBarStripProperties {
  ways: readonly QuerySearchWay[];
}

// 🧩 Component

/**
 * Renders the search box, which writes a rule for each way it searches, any of which may match.
 */
export function SearchBox(
  properties: Readonly<SearchBoxProperties>,
): ReactNode {
  const {
    catalog,
    className = "basis-full",
    onChange,
    value,
    ways,
  } = properties;

  // 🪝 Hooks
  const rules = value.filtering?.rules ?? [];
  const maximum = catalog.limits?.filterNodes ?? Number.POSITIVE_INFINITY;
  const current = findSearchText(rules, ways);
  const probe = toSearchRules(rules, ways, `${current}.`);
  const { onSubmit, onType, text } = useSearchText({
    current,
    isFull: countFilterNodes(probe) > maximum,
    write: (typed) => {
      const next = toSearchRules(rules, ways, typed);
      const isBlank = typed.trim() === "";
      let held: string | undefined;

      // Emptying adds no part, so a full filter still allows it.
      if (next !== rules && (isBlank || countFilterNodes(next) <= maximum)) {
        // Emptying may leave another rule, whose value the box then shows.
        held = isBlank ? "" : typed;
        onChange(
          setSlice(
            value,
            "filtering",
            next.length === 0 ? undefined : { rules: next },
          ),
        );
      }

      return held;
    },
  });

  // 🏗 Setup
  const typedRules = toSearchRules(rules, ways, text);
  const isOver = typedRules !== rules && countFilterNodes(typedRules) > maximum;
  const blocked =
    text.trim() !== "" && isOver
      ? toFilterLimit(maximum)(() => rules)?.reason
      : undefined;

  // 💪 Handlers
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();
    onSubmit();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="search-box"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
      >
        <Input
          aria-label="Search"
          enterKeyHint="search"
          maxLength={VALUE_MAXIMUM_LENGTH}
          onChange={(event) => {
            onType(event.target.value);
          }}
          placeholder="Search"
          type="search"
          value={text}
        />
      </form>
      {blocked === undefined ? null : (
        <p
          className="text-muted-foreground text-sm"
          role="status"
        >
          {blocked}
        </p>
      )}
    </div>
  );
}

// 🔏 Private Functions

/** What the box shows: the first text of the rules it writes. */
function findSearchText(
  rules: readonly QueryFilterRule[],
  ways: readonly QuerySearchWay[],
): string {
  for (const rule of rules) {
    if (!isWritten(rule, ways)) continue;

    for (const value of rule.values) {
      if (value.trim() !== "") return value;
    }
  }

  return "";
}

/** Whether the box writes a rule: a search one not moved to another attribute. */
function isWritten(
  { either, field }: QueryFilterRule,
  ways: readonly QuerySearchWay[],
): boolean {
  return either === SEARCH_EITHER && ways.some((way) => way.field === field);
}

/** The rules after a search, or the same ones when it changes nothing. */
function toSearchRules(
  rules: readonly QueryFilterRule[],
  ways: readonly QuerySearchWay[],
  text: string,
): readonly QueryFilterRule[] {
  const current = findSearchText(rules, ways);
  const isBlank = text.trim() === "";

  // A blank box changes nothing in rules with no value, or with no rule.
  if (isBlank ? current === "" : text === current) return rules;

  // Emptying removes the rules, so that no other value of them comes into the box.
  if (isBlank) return rules.filter(({ either }) => either !== SEARCH_EITHER);

  const next: QueryFilterRule[] = [];
  let isEdited = false;

  // Ways the reader removed or changed stay so while they type.
  for (const rule of rules) {
    if (isWritten(rule, ways)) {
      isEdited = true;
      next.push({ ...rule, values: toEditedValues(rule.values, text) });
    } else {
      next.push(rule);
    }
  }

  for (const { field, operator } of isEdited ? [] : ways) {
    next.push({ either: SEARCH_EITHER, field, operator, values: [text] });
  }

  return next;
}
