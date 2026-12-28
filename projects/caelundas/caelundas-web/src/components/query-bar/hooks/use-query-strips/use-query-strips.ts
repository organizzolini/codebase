import { createElement } from "react";

import { SkyfieldStrips } from "../../components/skyfield-strips/skyfield-strips";
import { PICKER_MENUS } from "../../query-string.constants";
import { VIEW_PLACEHOLDER } from "../use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";
import { LAYOUT_PLACEHOLDER } from "../use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../use-layout-parameters/layout-names.utilities";

import type {
  UseQueryStripsProperties,
  UseQueryStripsResult,
} from "./use-query-strips.types";
import type { QueryBarStripName } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * The strips a layout draws, their menus, and the skyfield's own controls.
 */
export function useQueryStrips(
  properties: Readonly<UseQueryStripsProperties>,
): UseQueryStripsResult {
  const { isPaged, layout } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isTable = layout === "table";
  const stripMenus = {
    layout: { placeholder: LAYOUT_PLACEHOLDER },
    select: {
      ...PICKER_MENUS,
      placeholder: isTable ? "Select..." : "Select metrics",
    },
    view: { placeholder: VIEW_PLACEHOLDER },
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  if (layout === "skyfield") {
    return {
      entries: [
        {
          label: "Skyfield",
          render: renderSkyfieldEntry,
          value: "View, focus and play",
        },
      ],
      ownStrips: createElement(SkyfieldStrips, { className: "contents" }),
      stripMenus,
      strips: ["layout", "display", "view", "filter"],
    };
  }

  const strips: QueryBarStripName[] = ["layout", "display", "view"];

  // The page over the table's rows, then the columns or metrics to select.
  if (isTable && isPaged) strips.push("page");
  if (isTable || isMetricLayout(layout)) strips.push("select");

  return { stripMenus, strips: [...strips, "group", "sort", "filter"] };
}

// 🔏 Private Functions

/** The skyfield's controls in the sheet, each large enough to touch. */
function renderSkyfieldEntry(): ReactNode {
  return createElement(SkyfieldStrips, {
    className:
      "flex flex-col items-start gap-2 [&_button]:min-h-11 [&_button]:min-w-11",
  });
}
