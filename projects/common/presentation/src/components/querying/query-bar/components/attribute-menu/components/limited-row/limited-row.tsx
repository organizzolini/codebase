import { countFilterNodes } from "../../../../query-bar.utilities";
import { toggleFilter, toggleLevel } from "../../attribute-menu.utilities";
import { AttributeRow } from "../attribute-row/attribute-row";

import { toOverReason } from "./limited-row.utilities";

import type { AttributeView } from "../../attribute-menu.types";
import type { AttributeRowProperties } from "../attribute-row/attribute-row";
import type { ReactNode } from "react";

// 🔖 Type

/** A row, and what a tick of it is tried on. */
export interface LimitedRowProperties extends AttributeRowProperties {
  view: AttributeView;
}

// 🧩 Component

/**
 * Renders a row, blocked with the reason when ticking it would pass a limit.
 */
export function LimitedRow(
  properties: Readonly<LimitedRowProperties>,
): ReactNode {
  const { view, ...rest } = properties;
  const { row } = rest;
  const { box, isDisabled, path } = row;
  const { either, index, limits, query, strip } = view;

  // 🪝 Hooks

  // 🏗 Setup
  // Tried here, in a component: any deeper would pass the depth limit.
  let { blocked } = row;
  const maximum = {
    filter: limits?.filterNodes,
    group: limits?.groupingLevels,
    sort: limits?.sortingLevels,
  }[strip];

  if (
    blocked === undefined &&
    box !== undefined &&
    !isDisabled &&
    maximum !== undefined
  ) {
    const next =
      strip === "filter"
        ? toggleFilter(index, query, { either, path })
        : toggleLevel(index, query, { path, strip });

    blocked = toOverReason({ maximum, query, strip }, next, [
      countFilterNodes(next.filtering?.rules ?? []),
      countFilterNodes(query.filtering?.rules ?? []),
    ]);
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <AttributeRow
      {...rest}
      row={{ ...row, blocked }}
    />
  );
}
