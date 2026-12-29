import { useSearch } from "@tanstack/react-router";

import { expandGrouping } from "@codebase/presentation";

import { toLayoutAttributes } from "../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";

import { NO_LEVELS } from "./event-groups.constants";

import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseGroupQueryResult } from "./use-group-query.types";

// 🧩 Hook

/**
 * Reads the link's grouping, its roots written out as the layout offers them.
 */
export function useGroupQuery(
  attributes: readonly AttributeFieldsFragment[] = [],
  layout?: LayoutName,
): UseGroupQueryResult {
  // 🪝 Hooks
  const group = useSearch({
    from: "/",
    select: (search) => search.grouping,
    structuralSharing: true,
  });

  // 🏗 Setup
  const grouping = expandGrouping(
    toLayoutAttributes(attributes, { layout }),
    group,
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault: grouping === undefined, value: grouping ?? NO_LEVELS };
}
