import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { QueryMenuTree } from "../../../../../query-menu-tree/query-menu-tree";
import { QueryPager } from "../../../../../query-pager/query-pager";
import { usePager } from "../../../presentation-strips/components/page-strip/hooks/use-pager/use-pager";
import { PresentationStrips } from "../../../presentation-strips/presentation-strips";
import { TOUCH_SIZED } from "../../../query-sheet/query-sheet.constants";

import type { RenderStripInPlace } from "../../../../../query-strip/query-strip.types";
import type { ArrangementSheetProperties } from "../../arrangement-sheet";
import type { SheetSettingName } from "../../arrangement-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The query, its changes, and which listed strip to draw. */
export interface SheetSettingProperties extends Pick<
  ArrangementSheetProperties,
  "catalog" | "menus" | "onChange" | "total" | "value"
> {
  className?: string | undefined;
  setting: SheetSettingName;
  settingsRows?: ArrangementSheetProperties["settingsRows"];
}

// 🧩 Component

/**
 * Renders one listed strip's setting in place: its opener's menu, or the pager.
 */
export function SheetSetting(
  properties: Readonly<SheetSettingProperties>,
): ReactNode {
  const {
    className = TOUCH_SIZED,
    setting,
    settingsRows,
    ...bound
  } = properties;

  // 🪝 Hooks
  const { setSlice } = useQueryCatalog();
  const { toPager } = usePager();

  // 🏗 Setup
  const renderInPlace: RenderStripInPlace = ({ menu, title }) => (
    <div className={className}>
      {menu && (
        <QueryMenuTree
          {...menu}
          // A sheet is one column wide.
          columns={false}
          label={`Search ${title}`}
          // The sheet scrolls, so its menu must not.
          listClassName="p-1"
        />
      )}
    </div>
  );
  const strip = { ...bound, renderInPlace };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (setting !== "page") {
    return (
      <PresentationStrips
        {...strip}
        only={setting}
        settingsRows={settingsRows}
      />
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sheet-setting"
    >
      <QueryPager {...toPager(bound, setSlice)} />
    </div>
  );
}
