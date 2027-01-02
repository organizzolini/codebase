import { useState } from "react";

import { Button } from "../../../../../../ui/button";
import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { DatePicker } from "../../../date-facet/components/date-picker/date-picker";
import { useAttributePicks } from "../../hooks/use-attribute-picks/use-attribute-picks";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { BoundsForm } from "./components/bounds-form/bounds-form";
import { ComparisonSelect } from "./components/comparison-select/comparison-select";
import { OptionGroups } from "./components/option-groups/option-groups";
import { TextPanel } from "./components/text-panel/text-panel";
import { useValueComparisons } from "./hooks/use-value-comparisons/use-value-comparisons";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogLimits } from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeComparison,
  ValuePanelBinding,
} from "../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What the menu or sheet binds, and the zone of its days. */
export interface ValuePanelProperties extends ValuePanelBinding {
  /** What days are picked in; the reader's own without it. */
  timeZone?: string | undefined;
}

/** What an input writes: one text, or a number's or day's values. */
type Write = (
  typed: readonly string[] | string,
) => readonly string[] | string | undefined;

// 🧩 Component

/**
 * Renders a comparison and the inputs for a number, duration, text or date, over its own values and any ready-made ranges.
 */
export function ValuePanel(
  properties: Readonly<ValuePanelProperties>,
): ReactNode {
  const {
    attribute,
    className = "flex flex-col",
    either,
    limits,
    onChange,
    query,
  } = properties;
  const { toWrittenQuery } = useAttributePicks();
  const { findTypedRule, listComparisons, toEnds } = useValueComparisons();

  // 🪝 Hooks
  const { isPickedRule } = useAttributeIndex();
  const rule = findTypedRule(properties.index, query, {
    either,
    isPickedRule,
    slug: attribute.slug,
  });
  const [chosen, setChosen] = useState<string>();
  const [notice, setNotice] = useState<string>();
  // Any value's are exceptions, which no input holds.
  const values = rule?.operator === "ANY" ? [] : (rule?.values ?? []);
  const revision = useRevision(JSON.stringify(values));

  // 🏗 Setup
  const { comparisons: offered, held } = listComparisons(attribute, rule);
  const picked =
    offered.find(({ value }) => value === (chosen ?? held)) ?? offered[0];
  const isRequired = either === undefined && attribute.isFilteringRequired;

  // 💪 Handlers
  // Gives back what an input should hold again, when nothing may change.
  const write: Write = (typed) => {
    const next = [typed].flat();
    const rest =
      picked?.condition.operator !== "ANY" && next.join("").trim() === ""
        ? undefined
        : toRule({ either, slug: attribute.slug }, picked, next);
    const written = toWrittenQuery(query, { isRequired, next: rest, rule });
    const isRefused =
      isRequired &&
      rest === undefined &&
      rule !== undefined &&
      written === query;

    setNotice(isRefused ? `${attribute.name} is required.` : undefined);

    if (!isRefused) {
      revision.expect(JSON.stringify(rest?.values ?? []));

      if (written !== query) onChange(written);
    }

    const back = typeof typed === "string" ? values[0] : values;

    return isRefused ? back : undefined;
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  if (picked === undefined) {
    return (
      <p
        className="text-muted-foreground p-2 text-sm"
        data-testid="value-panel"
      >
        No comparison is offered for {attribute.name}.
      </p>
    );
  }

  return (
    <div
      className={className}
      data-testid="value-panel"
    >
      <ComparisonSelect
        comparisons={offered}
        onPick={setChosen}
        value={picked.value}
      />
      {/* Kept while the panel writes, so that the focus stays put. */}
      <ValueInputs
        key={`${picked.value} ${revision.count}`}
        attribute={attribute}
        canClear={rule !== undefined && rule.operator !== "ANY" && !isRequired}
        isAddition={rule === undefined}
        isAny={picked.condition.operator === "ANY"}
        isHeld={picked.value === held}
        isRanged={picked.isRanged}
        limits={limits}
        onWrite={write}
        probe={toRule(
          { either, slug: attribute.slug },
          picked,
          toProbe(picked),
        )}
        query={query}
        timeZone={properties.timeZone}
        values={toEnds(values, picked, rule)}
      />
      {notice === undefined ? null : (
        <p
          className="text-destructive px-2 pb-2 text-sm"
          role="alert"
        >
          {notice}
        </p>
      )}
      <OptionGroups
        attribute={attribute}
        either={either}
        index={properties.index}
        limits={limits}
        onChange={onChange}
        query={query}
        toIcon={properties.toIcon}
      />
    </div>
  );
}

// 🔏 Private Functions

/** The date picker over a rule's two days, or why there is no room. */
function DayInput({
  blocked,
  canClear,
  onWrite,
  timeZone,
  values,
}: Readonly<{
  blocked: string | undefined;
  canClear: boolean;
  onWrite: Write;
  timeZone: string | undefined;
  values: readonly string[];
}>): ReactNode {
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  // A Swedish date reads as YYYY-MM-DD.
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: zone });
  // An open end shows as the other, and a new rule as today.
  const from = values[0] || values[1] || today;
  const to = values[1] || from;

  if (blocked !== undefined) {
    return (
      <BoundsForm
        blocked={blocked}
        boxes={[]}
        onApply={() => {
          onWrite([]);
        }}
      />
    );
  }

  return (
    <>
      <DatePicker
        onApply={(range) => {
          onWrite([range.from, range.to]);
        }}
        onClose={() => {
          // The menu closes itself.
        }}
        range={{ from, to }}
        timeZone={zone}
      />
      {canClear ? (
        <Button
          className="m-2"
          onClick={() => {
            onWrite([]);
          }}
          size="sm"
          variant="outline"
        >
          Clear
        </Button>
      ) : null}
    </>
  );
}

/** One number's box, or a range's two, either of which may be left open. */
function NumberInputs({
  blocked,
  isRanged,
  onApply,
  values,
}: Readonly<{
  blocked: string | undefined;
  isRanged: boolean;
  /** Gives the values to hold again when it refuses these. */
  onApply: Write;
  values: readonly string[];
}>): ReactNode {
  const [[from, to], setTyped] = useState<readonly [string, string]>([
    values[0] ?? "",
    values[1] ?? "",
  ]);
  const setFrom = (next: string): void => {
    setTyped([next, to]);
  };
  const boxes = isRanged
    ? [
        { label: "From", onChange: setFrom, value: from },
        {
          label: "To",
          onChange: (next: string) => {
            setTyped([from, next]);
          },
          value: to,
        },
      ]
    : [{ label: "Value", onChange: setFrom, value: from }];
  const isBackwards = isRanged && from && to && Number(from) > Number(to);

  return (
    <BoundsForm
      blocked={blocked}
      boxes={boxes}
      error={isBackwards ? "From must be no greater than To." : undefined}
      onApply={() => {
        const back = onApply(
          // A number input takes `.5` and `1E3`, which the APIs refuse. Any other
          // is sent as typed, since a long one would lose digits.
          boxes.map(({ value }) =>
            /^(?:-?\d+(?:\.\d+)?)?$/u.test(value.trim()) ||
            !Number.isFinite(Number(value))
              ? value
              : String(Number(value)),
          ),
        );

        if (typeof back === "object") {
          setTyped([back[0] ?? "", back[1] ?? ""]);
        }
      }}
    />
  );
}

/** Stand-in values, to ask whether a finished rule would pass the filter's cap. */
function toProbe({ condition, isRanged }: AttributeComparison): string[] {
  if (condition.operator === "ANY") return [];

  return isRanged ? ["0", "0"] : ["0"];
}

/** The rule a comparison writes of these values, in the filter named. */
function toRule(
  { either, slug }: Readonly<{ either: string | undefined; slug: string }>,
  picked: AttributeComparison | undefined,
  values: readonly string[],
): QueryFilterRule {
  return {
    ...(either === undefined ? {} : { either }),
    field: slug,
    ...(picked?.condition ?? { operator: "IS" }),
    values,
  };
}

/**
 * Counts the changes to a rule's values made elsewhere, which its inputs start
 * over from. `expect` names what the panel itself is writing.
 */
function useRevision(values: string): {
  count: number;
  expect: (next: string) => void;
} {
  const [state, setState] = useState({ count: 0, own: values, seen: values });

  if (state.seen !== values) {
    const count = state.count + (values === state.own ? 0 : 1);

    setState({ count, own: values, seen: values });
  }

  return {
    count: state.count,
    expect: (own) => {
      setState((last) => ({ ...last, own }));
    },
  };
}

/** The inputs for the attribute's kind, or why a full filter takes none. */
function ValueInputs({
  attribute: { name, valueType },
  canClear,
  isAddition,
  isAny,
  isHeld,
  isRanged,
  limits,
  onWrite,
  probe,
  query,
  timeZone,
  values,
}: Readonly<{
  attribute: Attribute;
  /** Whether the rule can be removed. */
  canClear: boolean;
  /** Whether writing adds a rule, which a full filter has no room for. */
  isAddition: boolean;
  /** Any value or no value, which only applies. */
  isAny: boolean;
  /** Whether the comparison shown is the rule's own. */
  isHeld: boolean;
  isRanged: boolean;
  limits: QueryCatalogLimits | undefined;
  onWrite: Write;
  /** A rule like the one typed, as any values count the same. */
  probe: QueryFilterRule;
  query: QueryState;
  timeZone: string | undefined;
  values: readonly string[];
}>): ReactNode {
  const { countFilterNodes, toFilterLimitReason } = useQueryCatalog();
  const maximum = limits?.filterNodes;
  const blocked =
    isAddition &&
    maximum !== undefined &&
    countFilterNodes([...(query.filtering?.rules ?? []), probe]) > maximum
      ? toFilterLimitReason(maximum)
      : undefined;

  if (isAny) {
    return isHeld ? null : (
      <BoundsForm
        blocked={blocked}
        boxes={[]}
        onApply={() => {
          onWrite([]);
        }}
      />
    );
  }

  if (valueType === "TEXT") {
    return (
      <TextPanel
        blocked={blocked}
        label={`${name} value`}
        onApply={onWrite}
        value={values[0] ?? ""}
      />
    );
  }

  return valueType === "DATE" || valueType === "PERIOD" ? (
    <DayInput
      blocked={blocked}
      canClear={canClear}
      onWrite={onWrite}
      timeZone={timeZone}
      values={values}
    />
  ) : (
    <NumberInputs
      blocked={blocked}
      isRanged={isRanged}
      onApply={onWrite}
      values={values}
    />
  );
}
