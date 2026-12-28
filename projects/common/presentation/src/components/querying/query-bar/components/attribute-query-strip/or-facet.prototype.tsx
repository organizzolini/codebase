// PROTOTYPE, throwaway: one facet for a whole "or". No tests, not for main.
import { Crosshair, Trash2 } from "lucide-react";

import { Button } from "../../../../ui/button";
import { AttributeMenu } from "../attribute-menu/attribute-menu";
import { PickedFacet } from "../query-sheet/components/sheet-attributes/components/picked-list/components/picked-facet/picked-facet";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryFilterRule, QueryState } from "../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
} from "../attribute-menu/attribute-menu.types";
import type { FacetName } from "../facet-actions/facet-actions.types";
import type { QuerySheetBinding } from "../query-sheet/query-sheet.types";
import type { FacetsContext } from "./attribute-query-strip.types";
import type { ReactNode } from "react";

interface OrEdit {
  either: string;
  index: AttributeIndex;
  onChange: (query: QueryState) => void;
  query: QueryState;
}

/** The parts of one "or", with their places in the query. */
export function listParts(
  query: QueryState,
  either: string,
): { at: number; rule: QueryFilterRule }[] {
  return (query.filtering?.rules ?? []).flatMap((rule, at) =>
    rule.either === either ? [{ at, rule }] : [],
  );
}

/** "2 attributes", "is any of", "5 values", and the whole filter in words. */
export function summarizeOr(
  index: AttributeIndex,
  query: QueryState,
  either: string,
  toName: (at: number) => FacetName,
): { name: string; operator: string; title: string; values: string } {
  const parts = listParts(query, either);
  const fields = new Set(
    parts.map(({ rule }) => index.ranged.get(rule.field) ?? rule.field),
  );
  const isListing = parts.every(
    ({ at, rule }) =>
      rule.operator === "IS" &&
      rule.negated !== true &&
      ["is any of", undefined].includes(toName(at).operator),
  );
  const count = parts.reduce((sum, { rule }) => sum + rule.values.length, 0);
  const title = parts
    .map(({ at, rule }) => {
      const { name, operator, values } = toName(at);
      const listed =
        rule.values.length > 2 && isListing
          ? rule.values
              .map((slug) => index.attributes.get(slug)?.name ?? slug)
              .join(", ")
          : values;

      return [name, operator, listed].filter(Boolean).join(" ");
    })
    .join(", or ");

  return {
    name:
      fields.size === 1
        ? (index.attributes.get([...fields][0] ?? "")?.name ?? "1 attribute")
        : `${fields.size} attributes`,
    operator: isListing ? "is any of" : "matches any of",
    title,
    values: isListing
      ? `${count} ${count === 1 ? "value" : "values"}`
      : `${parts.length} ${parts.length === 1 ? "filter" : "filters"}`,
  };
}

/** Filter's attributes as a menu of attributes, each one a part of the "or". */
export function toAttributePicker(
  { either, index, onChange, query }: OrEdit,
  attributes: readonly Attribute[],
): {
  attributes: readonly Attribute[];
  onChange: (query: QueryState) => void;
  query: QueryState;
} {
  const fieldOf = ({ field }: QueryFilterRule): string =>
    index.ranged.get(field) ?? field;
  const parts = listParts(query, either).map(({ rule }) => rule);
  const levels = [...new Set(parts.map((rule) => fieldOf(rule)))];

  return {
    attributes: attributes.map((attribute) => ({
      ...attribute,
      groupingSteps: undefined,
      isGroupable: attribute.isFilterable || attribute.isFilteringRequired,
      isGroupingRequired: false,
      isLoneDefault: false,
    })),
    onChange: (next) => {
      const held = new Set(next.grouping?.levels);
      const isGone = (rule: QueryFilterRule): boolean =>
        rule.either === either && !held.has(fieldOf(rule));
      // A root takes its attributes' values, and gives them back.
      const freed = parts
        .filter((rule) => isGone(rule))
        .flatMap(({ values }) => values);
      const rules = (query.filtering?.rules ?? []).filter(
        (rule) => !isGone(rule),
      );

      for (const field of held) {
        if (levels.includes(field)) continue;

        const covered = new Set(index.covered.filter.get(field));
        rules.push({
          either,
          field,
          operator: "IS",
          values: freed.filter((slug) => covered.has(slug)),
        });
      }

      onChange({ ...query, filtering: { rules } });
    },
    query: { ...query, grouping: { levels } },
  };
}

/** Only and Remove, for the whole "or". */
export function OrActions({
  either,
  index,
  isSheet,
  onChange,
  onDone,
  query,
}: OrEdit & { isSheet?: boolean; onDone: () => void }): ReactNode {
  const rules = query.filtering?.rules ?? [];
  const size = isSheet ? "min-h-11 flex-1" : "flex-1";
  const only = rules.filter(
    (rule) =>
      rule.either === either ||
      (rule.either === undefined &&
        index.attributes.get(rule.field)?.isFilteringRequired === true),
  );
  const write = (next: QueryFilterRule[]): void => {
    onDone();
    onChange({ ...query, filtering: { rules: next } });
  };

  return (
    <div className="flex gap-1 border-t p-1">
      <Button
        className={size}
        disabled={only.length === rules.length}
        onClick={() => {
          write(only);
        }}
        size="sm"
        variant="ghost"
      >
        <Crosshair aria-hidden="true" />
        Only
      </Button>
      <Button
        className={size}
        onClick={() => {
          write(rules.filter((rule) => rule.either !== either));
        }}
        size="sm"
        variant="ghost"
      >
        <Trash2 aria-hidden="true" />
        Remove
      </Button>
    </div>
  );
}

/** Each part in full, with its own comparison, one row each. */
export function OrParts({
  either,
  onValues,
  ...shared
}: OrEdit &
  Pick<QuerySheetBinding, "limits" | "toIcon"> & {
    onValues: (field: string) => void;
  }): ReactNode {
  return (
    <ul
      aria-label="Any of these"
      className="p-1"
    >
      {listParts(shared.query, either).map(({ at, rule }, part) => (
        <li key={`${rule.field}/${at}`}>
          {part === 0 ? null : (
            <span className="text-muted-foreground flex items-center gap-2 px-2 text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              or
            </span>
          )}
          <PickedFacet
            {...shared}
            onOnly={() => {
              // The row's own list keeps no focus here.
            }}
            onOr={(_either, field) => {
              onValues(field);
            }}
            onRemove={() => {
              // The row's own list keeps no focus here.
            }}
            onValues={(_either, field) => {
              onValues(field);
            }}
            pick={{ at, either, field: rule.field, key: String(at) }}
            strip="filter"
          />
        </li>
      ))}
    </ul>
  );
}

/** The one facet of an "or" in a strip. */
export function toOrFacet(
  either: string,
  {
    attributes,
    context,
    onTidy,
  }: {
    attributes: readonly Attribute[];
    context: FacetsContext;
    onTidy: () => void;
  },
): QueryFacetModel {
  const { catalog, editedAt, names, onValues, query, source } = context;
  const { index, onChange } = source;
  const parts = listParts(query, either);
  const [first] = parts;
  const field = first?.rule.field ?? "";
  const words = summarizeOr(
    index,
    query,
    either,
    (at) => names[at] ?? { name: "", operator: undefined, values: undefined },
  );
  const edit = { either, index, onChange, query };

  return {
    key: `or:${either}`,
    label: words.name,
    onClose: onTidy,
    panel: (close) => (
      <>
        <AttributeMenu
          {...toAttributePicker(edit, attributes)}
          className="flex w-fit max-w-full min-w-0 flex-col [&_[data-place]]:hidden"
          onClose={close}
          opensOn={index.ranged.get(field) ?? field}
          placeholder="Match any of these attributes…"
          renderValuePanel={() => null}
          strip="group"
          toIcon={catalog.toIcon}
        />
        <OrActions
          {...edit}
          onDone={close}
        />
      </>
    ),
    segments: [
      {
        key: "operator",
        label: words.operator,
        onClose: onTidy,
        panel: (close) => (
          <OrParts
            {...edit}
            limits={catalog.limits}
            onValues={(next) => {
              close();
              onValues({ either, field: next }, true);
            }}
            toIcon={catalog.toIcon}
          />
        ),
        title: words.title,
      },
      {
        isOpen: parts.some(({ at }) => at === editedAt),
        key: "values",
        label: words.values,
        onOpenChange: (isOpen) => {
          onValues({ either, field }, isOpen);
        },
        panel: (close) => context.renderValues(close, { either, field }),
        title: words.title,
      },
    ],
    title: words.title,
  };
}
