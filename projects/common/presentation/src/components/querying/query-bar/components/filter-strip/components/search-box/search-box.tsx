import { Input } from "../../../../../../ui/input";
import { VALUE_MAXIMUM_LENGTH } from "../../../../query-bar.constants";
import { countFilterNodes, setSlice } from "../../../../query-bar.utilities";
import { toFilterLimit } from "../../filter-strip.utilities";
import { toEditedValues } from "../text-panel/text-panel.utilities";

import { useSearchText } from "./hooks/use-search-text/use-search-text";

import type {
  QueryBarStripProperties,
  QueryFilterRule,
} from "../../../../query-bar.types";
import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The query, and the attribute the box searches. */
export interface SearchBoxProperties extends QueryBarStripProperties {
  field: string;
}

// 🧩 Component

/**
 * Renders the search box, which writes one `MATCHES` rule on its attribute.
 */
export function SearchBox(
  properties: Readonly<SearchBoxProperties>,
): ReactNode {
  const {
    catalog,
    className = "basis-full",
    field,
    onChange,
    value,
  } = properties;

  // 🪝 Hooks
  const rules = value.filtering?.rules ?? [];
  const index = findSearchRule(rules, field);
  const maximum = catalog.limits?.filterNodes ?? Number.POSITIVE_INFINITY;
  const current =
    rules[index]?.values.find((entry) => entry.trim() !== "") ?? "";
  const probe = toSearchRules(rules, index, { field, text: `${current}.` });
  const { onSubmit, onType, text } = useSearchText({
    current,
    isFull: countFilterNodes(probe) > maximum,
    write: (typed) => {
      const next = toSearchRules(rules, index, { field, text: typed });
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
  const typedRules = toSearchRules(rules, index, { field, text });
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

/** Where the rule the box edits is: the first that matches the attribute. */
function findSearchRule(
  rules: readonly QueryFilterRule[],
  field: string,
): number {
  return rules.findIndex(
    (rule) =>
      rule.field === field &&
      rule.operator === "MATCHES" &&
      rule.negated !== true,
  );
}

/** The rules after a search, or the same ones when it changes nothing. */
function toSearchRules(
  rules: readonly QueryFilterRule[],
  index: number,
  { field, text }: Readonly<{ field: string; text: string }>,
): readonly QueryFilterRule[] {
  const before = rules[index]?.values ?? [];
  let first: string | undefined;

  for (const value of before) {
    if (value.trim() !== "") {
      first = value;
      break;
    }
  }

  const isBlank = text.trim() === "";

  // A blank box changes nothing in a rule with no value, or with no rule.
  if (isBlank ? first === undefined : text === first) return rules;

  // Emptying removes the rule, so that no other value of it comes into the box.
  const values = isBlank ? [] : toEditedValues(before, text);
  const next = [...rules];

  next.splice(
    index === -1 ? rules.length : index,
    index === -1 ? 0 : 1,
    ...(values.length === 0
      ? []
      : [{ field, operator: "MATCHES" as const, values }]),
  );

  return next;
}
