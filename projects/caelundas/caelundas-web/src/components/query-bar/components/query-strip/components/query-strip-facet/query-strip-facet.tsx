import { QueryMenuTree } from "../../../../../query-menu-tree/query-menu-tree";
import { useQueryStripFacet } from "../../../../hooks/use-query-strip-facet/use-query-strip-facet";
import { QueryFacet } from "../query-facet/query-facet";

import { QueryFacetLocked } from "./components/query-facet-locked/query-facet-locked";

import type { QueryFacetModel, QueryMenuModel } from "../../query-strip.types";
import type { QueryFacetSegmentProperties } from "../query-facet/components/query-facet-segment/query-facet-segment";
import type { ReactNode } from "react";

// 🔖 Type

/** A facet's model and how its menus open. */
export interface QueryStripFacetProperties {
  className?: string;
  facet: QueryFacetModel;
  /**
   * Gives a menu's handler for opening or closing, by its key.
   */
  onOpenChange: (key: string) => (open: boolean) => void;
  /**
   * The key of the menu open now, if any.
   */
  openKey: string | undefined;
  /**
   * Wraps a menu's tree so a pick can close it, by the menu's key.
   */
  toMenu: (
    source: QueryMenuModel,
    key: string,
    closes?: boolean,
  ) => QueryMenuModel;
}

// 🧩 Component

/**
 * Renders a facet's model: its button and segments, each with its tree, and its ellipsis.
 */
export function QueryStripFacet(
  properties: Readonly<QueryStripFacetProperties>,
): ReactNode {
  const {
    className = "contents",
    facet,
    onOpenChange,
    openKey,
    toMenu,
  } = properties;

  // 🪝 Hooks
  const { createEllipsis, createPanel, createSegmentButton } =
    useQueryStripFacet();

  // 🏗 Setup
  const segments: QueryFacetSegmentProperties[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const segment of facet.segments ?? []) {
    const key = `${facet.key}/${segment.key}`;

    segments.push({
      button: createSegmentButton(segment),
      id: segment.key,
      menu:
        segment.menu === undefined ? (
          createPanel(segment.panel, () => {
            onOpenChange(key)(false);
          })
        ) : (
          <QueryMenuTree {...toMenu(segment.menu, key, segment.closeOnPick)} />
        ),
      onOpenChange: onOpenChange(key),
      open: openKey === key,
    });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (facet.lockedReason !== undefined) {
    return (
      <QueryFacetLocked
        icon={facet.icon}
        label={facet.label}
        reason={facet.lockedReason}
      />
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-strip-facet=""
      data-testid="query-strip-facet"
    >
      <QueryFacet
        button={{ ...createSegmentButton(facet), direction: facet.direction }}
        ellipsis={createEllipsis(facet)}
        menu={
          facet.menu === undefined ? undefined : (
            <QueryMenuTree
              {...toMenu(facet.menu, facet.key, facet.closeOnPick)}
            />
          )
        }
        onOpenChange={onOpenChange(facet.key)}
        open={openKey === facet.key}
        segments={segments}
      />
    </div>
  );
}
