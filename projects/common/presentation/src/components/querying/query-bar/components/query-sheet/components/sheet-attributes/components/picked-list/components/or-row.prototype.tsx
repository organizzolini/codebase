// PROTOTYPE, throwaway: an "or" as one row of the phone's sheet.
import { cn } from "cn";
import { useState } from "react";

import { Button } from "../../../../../../../../../ui/button";
import {
  OrActions,
  OrParts,
  summarizeOr,
} from "../../../../../../attribute-query-strip/or-facet.prototype";
import { useAttributeIndex } from "../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import { useFacetName } from "../../../../../../facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";

import type { PickedListProperties } from "../picked-list";
import type { ReactNode } from "react";

const PART = "h-auto min-h-11 max-w-full shrink py-1 whitespace-normal";

/** The same three parts as a strip's facet; the middle one shows each part. */
export function OrRow(
  properties: Omit<PickedListProperties, "either"> & { either: string },
): ReactNode {
  const { either, index, limits, onChange, onPicking, onValues } = properties;
  const { query, toIcon } = properties;
  const { isPickedRule } = useAttributeIndex();
  const { toFacetName } = useFacetName();
  const { listComparisons } = useValueComparisons();
  const [isShown, setShown] = useState(false);
  const words = summarizeOr(index, query, either, (at) =>
    toFacetName(index, query, {
      at,
      isPickedRule,
      listComparisons,
      strip: "filter",
    }),
  );
  const field =
    query.filtering?.rules.find((rule) => rule.either === either)?.field ?? "";

  return (
    <div>
      <div className="flex flex-wrap items-center">
        <Button
          className={cn(PART, "px-2")}
          onClick={() => {
            onPicking(either);
          }}
          variant="ghost"
        >
          {words.name}
        </Button>
        <Button
          aria-expanded={isShown}
          className={cn(PART, "text-muted-foreground font-normal")}
          onClick={() => {
            setShown(!isShown);
          }}
          variant="ghost"
        >
          {words.operator}
        </Button>
        <Button
          aria-label={words.title}
          className={cn(PART, "ms-auto font-normal")}
          onClick={() => {
            onValues(either, field);
          }}
          variant="ghost"
        >
          {words.values}
        </Button>
      </div>
      {isShown ? (
        <div className="bg-background/60 mb-2 rounded-md border">
          <OrParts
            either={either}
            index={index}
            limits={limits}
            onChange={onChange}
            onValues={(next) => {
              onValues(either, next);
            }}
            query={query}
            toIcon={toIcon}
          />
          <OrActions
            either={either}
            index={index}
            onChange={onChange}
            onDone={() => {
              setShown(false);
            }}
            query={query}
            isSheet
          />
        </div>
      ) : null}
    </div>
  );
}
