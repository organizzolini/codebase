import { useNavigate, useSearch } from "@tanstack/react-router";

import { layoutSearchSchema } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";

import type {
  DisplayQueryValue,
  UseDisplayQueryResult,
} from "./use-display-query.types";

// 🧩 Hook

/**
 * Reads the link's all-day, color and symbol keys and writes their changes in place.
 */
export function useDisplayQuery(): UseDisplayQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value = useSearch({
    from: "/",
    select: (search) => toDisplayValue(layoutSearchSchema.parse(search)),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseDisplayQueryResult["onChange"] = (change) => {
    void navigate({
      replace: true,
      search: (previous) => ({ ...previous, ...change }),
    });
  };
  const onReset = (): void => {
    onChange({
      "layout.ad": undefined,
      "layout.colors": undefined,
      "layout.symbols": undefined,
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

/**
 * The display keys a parsed link names, none being absent rather than undefined.
 */
function toDisplayValue(parameters: DisplayQueryValue): DisplayQueryValue {
  return {
    ...(parameters["layout.ad"] === undefined
      ? {}
      : { "layout.ad": parameters["layout.ad"] }),
    ...(parameters["layout.colors"] === undefined
      ? {}
      : { "layout.colors": parameters["layout.colors"] }),
    ...(parameters["layout.symbols"] === undefined
      ? {}
      : { "layout.symbols": parameters["layout.symbols"] }),
  };
}
