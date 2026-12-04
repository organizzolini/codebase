import { Link2 } from "lucide-react";
import { createElement, useMemo } from "react";

import { NUMERIC_TAG_NAME } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.constants";
import {
  TAG_ALSO_UNDER,
  TAG_NOTE,
} from "../../../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type { EventFacet } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterValue } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  UseTagRenderDependencies,
  UseTagRenderResult,
} from "./use-tag-render.types";
import type {
  FilterOption,
  FilterValueDisplayContext,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Describes and renders the tag values a filter offers.
 */
export function useTagRender(
  dependencies: Readonly<UseTagRenderDependencies>,
): UseTagRenderResult {
  // 🪝 Hooks
  const { describeAlsoUnder } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What a tag option says beneath its name.
     */
    const describeTagOption = (option: FilterOption): string | undefined => {
      const note = TAG_NOTE.safeParse(option.data).data?.note;
      const parents =
        TAG_ALSO_UNDER.safeParse(option.data).data?.alsoUnder ?? [];
      // Each parent's last name only: its path up to the last slash, at the start or after a comma, goes.
      const names = parents
        .join(", ")
        .replaceAll(/(?:^|(?<=, ))[^,]*\/ /gu, "");
      const cue = parents.length === 0 ? undefined : `also ${names}`;

      return (
        [cue, note, option.description].filter(Boolean).join(" · ") || undefined
      );
    };
    /**
     * Whether every tag beneath a root ends in a number.
     */
    const isNumericFacet = (facet: EventFacet): boolean => {
      return facet.values.every((value) => NUMERIC_TAG_NAME.test(value.name));
    };
    /**
     * What a tag rule's chip shows: one tag with its icon.
     */
    const renderTagValue = (
      context: FilterValueDisplayContext<EventFilterValue>,
    ): ReactNode => {
      const { labels, options, values } = context;
      const [option] = options;

      if (values.length === 0) {
        return labels.selectPlaceholder;
      }

      if (values.length > 1) {
        return labels.valueCount(values.length);
      }

      const alsoUnder =
        option === undefined ? undefined : describeAlsoUnder(option);

      return createElement(
        "span",
        { className: "flex items-center gap-1.5" },
        option?.icon,
        option?.label ?? String(values[0]),
        alsoUnder === undefined
          ? null
          : createElement(
              "span",
              {
                "aria-label": alsoUnder.title,
                className: "text-muted-foreground flex shrink-0 items-center",
                "data-testid": "chip-also-under",
                role: "img",
                title: alsoUnder.title,
              },
              createElement(Link2, {
                "aria-hidden": true,
                className: "size-3",
              }),
            ),
      );
    };

    return { describeTagOption, isNumericFacet, renderTagValue };
  }, [describeAlsoUnder]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
