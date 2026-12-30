import { cn } from "cn";
import { ArrowDown, ArrowUp } from "lucide-react";

import { Button } from "../../../../../../../../../../ui/button";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import { useFacetName } from "../../../../../../../facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";
import { FacetOperator } from "../../../../../../../facet-actions/components/facet-operator/facet-operator";
import { FacetActions } from "../../../../../../../facet-actions/facet-actions";

import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../../../../../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  SheetPick,
} from "../../../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const WRAPPED =
  "h-auto min-h-11 max-w-full min-w-11 shrink py-1 text-left break-words whitespace-normal";

// 🔖 Type

/** One pick, and what its name, operator and values do. */
export interface PickedFacetProperties extends Pick<
  QuerySheetBinding,
  | "canCollapse"
  | "canExpand"
  | "limits"
  | "onChange"
  | "onCollapseAll"
  | "onExpandAll"
  | "query"
  | "toIcon"
> {
  className?: string | undefined;
  index: AttributeIndex;
  /** Told that Only is leaving it alone. */
  onOnly: () => void;
  onOr: (either: string, field: string) => void;
  /** Told that Remove is taking it away. */
  onRemove: () => void;
  onValues: (either: string | undefined, field: string) => void;
  pick: SheetPick;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders one pick: its place, its name opening its actions, its operator or step, and in Filter its values.
 */
export function PickedFacet(
  properties: Readonly<PickedFacetProperties>,
): ReactNode {
  const { className, index, onChange, pick, query } = properties;
  const { limits, onCollapseAll, onExpandAll, onOr, onValues } = properties;
  const { onRemove, strip } = properties;
  const { isPickedRule } = useAttributeIndex();
  const { toFacetName } = useFacetName();
  const { listComparisons } = useValueComparisons();
  const { at, either, field } = pick;
  const { name, operator, values } = toFacetName(index, query, {
    at,
    isPickedRule,
    listComparisons,
    strip,
  });
  const isAscending = query.sorting?.facets[at]?.order === "ASCENDING";
  const Arrow = isAscending ? ArrowUp : ArrowDown;
  const isGroup = strip === "group";
  const attribute = index.attributes.get(
    isGroup ? (index.steps.get(field) ?? field) : field,
  );

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={cn("flex min-w-0 flex-wrap items-center gap-x-1", className)}
      data-testid="picked-facet"
    >
      {strip === "filter" ? null : (
        <span className="bg-primary text-primary-foreground min-w-5 rounded px-1 text-center text-xs tabular-nums">
          {at + 1}
        </span>
      )}
      <FacetActions
        at={at}
        canCollapse={isGroup ? properties.canCollapse : undefined}
        canExpand={isGroup ? properties.canExpand : undefined}
        index={index}
        onChange={onChange}
        onCollapseAll={isGroup ? onCollapseAll : undefined}
        onExpandAll={isGroup ? onExpandAll : undefined}
        onOnly={properties.onOnly}
        onOr={onOr}
        onRemove={onRemove}
        query={query}
        strip={strip}
        trigger={
          <Button
            className={cn(WRAPPED, "justify-start")}
            data-at={at}
            data-field={field}
            data-name=""
            variant="ghost"
          >
            {attribute && properties.toIcon?.(attribute)}
            {name}
            {strip === "sort" ? (
              <>
                <Arrow aria-hidden="true" />
                <span className="sr-only">
                  {isAscending ? "ascending" : "descending"}
                </span>
              </>
            ) : null}
          </Button>
        }
        isSheet
      />
      {operator === undefined ? null : (
        <FacetOperator
          at={at}
          index={index}
          limits={limits}
          onChange={onChange}
          query={query}
          strip={strip}
          trigger={
            <Button
              aria-label={`${name}: ${operator}`}
              className={cn(WRAPPED, "text-muted-foreground font-normal")}
              variant="ghost"
            >
              {operator}
            </Button>
          }
          isSheet
        />
      )}
      {strip === "filter" ? (
        <Button
          aria-label={`${name}: ${values ?? "Values"}`}
          className={cn(WRAPPED, "ms-auto font-normal")}
          onClick={() => {
            onValues(either, field);
          }}
          title="Change values"
          variant="ghost"
        >
          {values ?? "Values"}
        </Button>
      ) : null}
    </div>
  );
}
