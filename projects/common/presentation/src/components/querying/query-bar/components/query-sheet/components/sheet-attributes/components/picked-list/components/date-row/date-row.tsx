import { cn } from "cn";
import { Fragment, useRef as useReference, useState } from "react";

import { Button } from "../../../../../../../../../../ui/button";
import { useDateFacet } from "../../../../../../../date-facet/hooks/use-date-facet/use-date-facet";
import { TOUCH_SIZED } from "../../../../../../query-sheet.constants";

import type { FilterDateRange } from "../../../../../../../date-facet/date-facet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The days shown, and how they move and are picked. */
export interface DateRowProperties {
  className?: string | undefined;
  date: FilterDateRange;
}

// 🧩 Component

/**
 * Renders the date range as a row: back, its title, forward and Today, the picker opening in place.
 */
export function DateRow(properties: Readonly<DateRowProperties>): ReactNode {
  const { className = "flex flex-col", date } = properties;

  // 🪝 Hooks
  const { toDateFacet } = useDateFacet();
  const [isOpen, setIsOpen] = useState(false);
  const title = useReference<HTMLButtonElement>(null);

  // 🏗 Setup
  const facet = toDateFacet(date);
  const [range, ...rest] = facet.segments;
  // The title's two dates, if it has two, which may only break apart.
  const dates = range.label.split(/(?<= (?:to|–|-)) /u);

  // 💪 Handlers
  // The picker takes its controls with it, so the title takes the focus.
  const close = (): void => {
    setIsOpen(false);
    title.current?.focus();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="date-row"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.stopPropagation();
          close();
        }
      }}
      role="presentation"
    >
      <div className="flex items-center gap-1 px-1">
        {[facet, range, ...rest].map((part) => (
          <Button
            key={part.key}
            ref={part === range ? title : undefined}
            aria-expanded={part.panel ? isOpen : undefined}
            aria-label={part.iconOnly ? part.label : undefined}
            className={cn(
              "h-auto min-h-11 min-w-11 whitespace-normal",
              part === range && "min-w-0 flex-1 px-0 font-semibold",
            )}
            onClick={() => {
              if (part.panel) {
                setIsOpen(!isOpen);
              } else {
                // Today takes its own button away, so the title takes over.
                if (part.key === "today") title.current?.focus();

                part.onPress?.();
              }
            }}
            variant="ghost"
          >
            {part.iconOnly ? part.icon : null}
            {!part.iconOnly && part !== range ? part.label : null}
            {part === range
              ? dates.map((day, at) => (
                  <Fragment key={day}>
                    {at === 0 ? null : " "}
                    <span className="whitespace-nowrap">{day}</span>
                  </Fragment>
                ))
              : null}
          </Button>
        ))}
      </div>
      {isOpen ? (
        <div
          className={cn(
            "flex max-w-full justify-center overflow-x-auto",
            TOUCH_SIZED,
          )}
        >
          {range.panel?.(close)}
        </div>
      ) : null}
    </div>
  );
}
