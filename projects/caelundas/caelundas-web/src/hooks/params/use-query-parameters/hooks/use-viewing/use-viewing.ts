import { useNavigate } from "@tanstack/react-router";

import { useSearchChange } from "../use-search-change/use-search-change";

import type { ViewSelection } from "../../../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseViewingResult } from "./use-viewing.types";

// 🧩 Hook

/**
 * Writes a picked view's filter, group and sort to the link in one history entry.
 */
export function useViewing(): UseViewingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleViewSelect: (selection) => {
      void navigate({
        replace: false,
        search: mergeSearch(toViewChange(selection)),
      });
    },
  };
}

// 🔏 Private Functions

/**
 * The link change for a view: its filter, group and sort, from the first page.
 */
function toViewChange({
  filter,
  group,
  sort,
}: Readonly<ViewSelection>): Partial<QueryParameters> {
  return { filter, group, page: undefined, sort };
}
