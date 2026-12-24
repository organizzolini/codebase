import { useNavigate, useSearch } from "@tanstack/react-router";

import { toLayoutViewSearch } from "../../../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import { toOfferedGrouping } from "../../../../../../../../hooks/use-group-query/event-group-layouts.utilities";
import { toAllDayDisplay } from "../../../../../../../../query-string.utilities";

import { layoutSearchSchema } from "./calendar-search.schemas";

import type { EventGrouping } from "../../../../../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../layout-names.types";
import type {
  LayoutQueryChange,
  LayoutQueryValue,
  UseLayoutQueryResult,
} from "./use-layout-query.types";

// 🧩 Hook

/**
 * Reads the link's layout keys, shared structurally so a change to the sky alone does not render the page again, and writes their changes.
 */
export function useLayoutQuery(): UseLayoutQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value = useSearch({
    from: "/",
    select: (search) => toLayoutValue(layoutSearchSchema.parse(search)),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange = (change: LayoutQueryChange, replace = false): void => {
    void navigate({
      replace,
      search: (previous) => ({
        ...previous,
        // A layout opens with its all-day rows as they come.
        ...("layout" in change
          ? { display: toAllDayDisplay(previous.display, "grouped") }
          : {}),
        // And without the periods it cannot group by.
        ...(change.layout === undefined || previous.group === undefined
          ? {}
          : { group: toLayoutGroup(previous.group, change.layout) }),
        ...("layout" in change &&
          toLayoutViewSearch(previous.layout, change.layout)),
        ...change,
      }),
    });
  };
  const onReset = (): void => {
    onChange({
      layout: undefined,
      "layout.date": undefined,
      "layout.end": undefined,
      "layout.scale": undefined,
      page: undefined,
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: Object.keys(value).length === 0,
    onChange,
    onReset,
    value,
  };
}

// 🔏 Private Functions

/** The link's grouping as a layout can draw it, none when nothing is left. */
function toLayoutGroup(
  group: EventGrouping,
  layout: LayoutName,
): EventGrouping | undefined {
  const offered = toOfferedGrouping(group, layout);

  return offered.length === 0 ? undefined : offered;
}

/**
 * The layout keys a parsed link names, none being absent rather than undefined.
 */
function toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue {
  return {
    ...(parameters.layout === undefined ? {} : { layout: parameters.layout }),
    ...(parameters.display === undefined
      ? {}
      : { display: parameters.display }),
    ...(parameters["layout.date"] === undefined
      ? {}
      : { "layout.date": parameters["layout.date"] }),
    ...(parameters["layout.end"] === undefined
      ? {}
      : { "layout.end": parameters["layout.end"] }),
    ...(parameters["layout.scale"] === undefined
      ? {}
      : { "layout.scale": parameters["layout.scale"] }),
  };
}
