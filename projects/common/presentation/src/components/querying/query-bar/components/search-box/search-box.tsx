import { Input } from "../../../../ui/input";
import { useQueryCatalog } from "../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { SEARCH_EITHER, VALUE_MAXIMUM_LENGTH } from "../../query-bar.constants";

import { useSearchText } from "./hooks/use-search-text/use-search-text";

import type { QueryFilterRule } from "../../../query-link/components/query-language/query-language.types";
import type {
  QueryBarStripProperties,
  QuerySearchWay,
} from "../../query-bar.types";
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
  const { countFilterNodes, setSlice, toFilterLimitReason } = useQueryCatalog();
  const rules = value.filtering?.rules ?? [];
  const maximum = catalog.limits?.filterNodes ?? Number.POSITIVE_INFINITY;
  const search = { rules, ways, written: listWritten(rules, ways) };
  const current = findSearchText(search.written);
  const probe = toSearchRules(search, `${current}.`);
  const { onSubmit, onType, text } = useSearchText({
    current,
    // With no way to search yet, the text waits for one.
    isFull: ways.length === 0 || countFilterNodes(probe) > maximum,
    write: (typed) => {
      const next = toSearchRules(search, typed);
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
  const typedRules = toSearchRules(search, text);
  const isOver = typedRules !== rules && countFilterNodes(typedRules) > maximum;
  const blocked =
    text.trim() !== "" && isOver ? toFilterLimitReason(maximum) : undefined;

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
function findSearchText(written: ReadonlySet<QueryFilterRule>): string {
  for (const { values } of written) {
    for (const value of values) {
      if (value.trim() !== "") return value;
    }
  }

  return "";
}

/** The rules the box writes: its own, less any moved to another attribute. */
function listWritten(
  rules: readonly QueryFilterRule[],
  ways: readonly QuerySearchWay[],
): ReadonlySet<QueryFilterRule> {
  const fields = new Set(ways.map(({ field }) => field));

  return new Set(
    rules.filter(
      ({ either, field }) => either === SEARCH_EITHER && fields.has(field),
    ),
  );
}

/**
 * A rule's values with its first one edited: blank ones are skipped, the rest
 * kept, and a blank edit removes only the first.
 */
function toEditedValues(values: readonly string[], typed: string): string[] {
  const written: string[] = [];

  for (const value of values) {
    if (value.trim() !== "") written.push(value);
  }

  const [, ...others] = written;

  return typed.trim() === "" ? others : [typed, ...others];
}

/** The rules after a search, or the same ones when it changes nothing. */
function toSearchRules(
  {
    rules,
    ways,
    written,
  }: Readonly<{
    rules: readonly QueryFilterRule[];
    ways: readonly QuerySearchWay[];
    written: ReadonlySet<QueryFilterRule>;
  }>,
  text: string,
): readonly QueryFilterRule[] {
  const current = findSearchText(written);
  const isBlank = text.trim() === "";

  // A blank box changes nothing in rules with no value, or with no rule.
  if (isBlank ? current === "" : text === current) return rules;

  // Emptying removes the rules, so that no other value of them comes into the box.
  if (isBlank) return rules.filter(({ either }) => either !== SEARCH_EITHER);

  const next: QueryFilterRule[] = [];

  // Ways the reader removed or changed stay so while they type.
  for (const rule of rules) {
    if (written.has(rule)) {
      next.push({ ...rule, values: toEditedValues(rule.values, text) });
    } else {
      next.push(rule);
    }
  }

  for (const { field, operator } of written.size === 0 ? ways : []) {
    next.push({ either: SEARCH_EITHER, field, operator, values: [text] });
  }

  return next;
}
