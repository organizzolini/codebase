import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";

import type {
  QueryBarIcons,
  QueryBarStripProperties,
} from "../../query-bar.types";
import type { FilterStripProperties } from "./components/filter-strip/filter-strip";
import type { GroupStripProperties } from "./components/group-strip/group-strip";
import type { ReactNode } from "react";

// 🔖 Type

/** What the group, sort and filter strips take. */
export interface ArrangementStripsProperties
  extends
    Omit<QueryBarStripProperties, "className" | "facets" | "icon">,
    Pick<FilterStripProperties, "failedAttributes" | "onLoadOptions">,
    Pick<GroupStripProperties, "onCollapseAll" | "onExpandAll"> {
  icons?: QueryBarIcons | undefined;
}

// 🧩 Component

/**
 * Renders the strips of which results there are and their order: group, sort and filter.
 */
export function ArrangementStrips(
  properties: Readonly<ArrangementStripsProperties>,
): ReactNode {
  const {
    failedAttributes,
    icons,
    onCollapseAll,
    onExpandAll,
    onLoadOptions,
    ...strip
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <GroupStrip
        {...strip}
        failedAttributes={failedAttributes}
        icon={icons?.group}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
        onLoadOptions={onLoadOptions}
      />
      <SortStrip
        {...strip}
        icon={icons?.sort}
      />
      <FilterStrip
        {...strip}
        failedAttributes={failedAttributes}
        icon={icons?.filter}
        onLoadOptions={onLoadOptions}
      />
    </>
  );
}
