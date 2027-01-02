import { useState } from "react";

import { Button } from "../../ui/button";
import { ButtonGroup } from "../../ui/button-group";
import { useMenuNodes } from "../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";

import { QueryFacet } from "./components/query-facet/query-facet";
import { QueryMenuPopover } from "./components/query-menu-popover/query-menu-popover";
import { useFacetKeys } from "./hooks/use-facet-keys/use-facet-keys";
import { useRemovalFocus } from "./hooks/use-removal-focus/use-removal-focus";
import { useStripLines } from "./hooks/use-strip-lines/use-strip-lines";
import { StripMenuContext } from "./hooks/use-strip-menu/use-strip-menu.constants";
import {
  QUERY_FACET_PARTS_CLASS_NAME,
  QUERY_STRIP_CLASS_NAME,
} from "./query-strip.constants";

import type { UseMenuNodesResult } from "../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type {
  QueryMenuOptions,
  QueryStripAdditions,
  QueryStripModel,
  RenderStripInPlace,
} from "./query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A strip's model, and what its caller adds. */
export interface QueryStripProperties {
  /**
   * The caller's own facets, drawn before and after the model's.
   */
  added?: QueryStripAdditions | undefined;
  /**
   * The caller's own rows of the opener's menu, ticked and picked apart.
   */
  caller?: Parameters<UseMenuNodesResult["toCallerMenu"]>[1] | undefined;
  className?: string | undefined;
  /** Opens the opener's menu from outside, until `onClose`. */
  isOpen?: boolean | undefined;
  /**
   * How every menu of the strip searches and opens.
   */
  menus?: QueryMenuOptions | undefined;
  model: QueryStripModel;
  /** Told as a menu opened from outside closes. */
  onClose?: (() => void) | undefined;
  /** Draws the opener's menu in place of the strip. */
  renderInPlace?: RenderStripInPlace | undefined;
}

// 🧩 Component

/**
 * Renders a strip: an opener with its menu, joined to a button per facet.
 */
export function QueryStrip(
  properties: Readonly<QueryStripProperties>,
): ReactNode {
  const {
    added,
    caller,
    className = "contents",
    menus,
    model,
    renderInPlace,
  } = properties;
  const { closeOnPick, extra, hint, menu, panel, title } = model;
  const given = [
    ...(added?.before ?? []),
    ...model.facets,
    ...(added?.after ?? []),
  ];
  const Icon = model.icon;

  // 🪝 Hooks
  const { observeStripLines } = useStripLines();
  const { toCallerMenu } = useMenuNodes();
  const [openId, setOpenId] = useState<string>();
  const { keys } = useFacetKeys(given.map((facet) => facet.key));
  const { facets, ref: facetsReference } = useRemovalFocus(given);

  // 🏗 Setup
  const isAttached = facets.length > 0 || Boolean(extra);
  const opened =
    caller === undefined || menu === undefined
      ? menu
      : {
          ...menu,
          ...toCallerMenu(
            {
              items: menu.items,
              onChange: menu.onValueChange,
              value: menu.value,
            },
            caller,
          ),
        };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (renderInPlace) {
    return renderInPlace({ menu: opened && { ...menus, ...opened }, title });
  }

  // 🎨 Markup
  return (
    <div
      ref={observeStripLines}
      aria-label={title}
      className={className}
      data-testid="query-strip"
      role="group"
    >
      <StripMenuContext value={{ openId, setOpenId }}>
        <div
          ref={facetsReference}
          className={QUERY_STRIP_CLASS_NAME}
          data-attached={isAttached ? "" : undefined}
        >
          <div
            className="flex shrink-0"
            data-strip-item=""
          >
            <ButtonGroup
              className={QUERY_FACET_PARTS_CLASS_NAME}
              data-strip-trigger=""
            >
              <div
                className="contents"
                data-facet-part=""
              >
                <QueryMenuPopover
                  closeOnPick={closeOnPick === true}
                  isOpen={properties.isOpen === true ? true : undefined}
                  menu={opened && { ...menus, ...opened }}
                  onOpenChange={
                    // It is open, so all it asks for is to close.
                    properties.isOpen === true ? properties.onClose : undefined
                  }
                  panel={panel}
                  title={title}
                  trigger={
                    <Button
                      size="sm"
                      title={hint}
                      variant="outline"
                    >
                      {Icon === null ? null : <Icon aria-hidden="true" />}
                      {title}
                    </Button>
                  }
                />
              </div>
            </ButtonGroup>
          </div>
          {facets.map((facet, index) => (
            <QueryFacet
              key={keys[index]}
              facet={facet}
              menus={menus}
            />
          ))}
          {extra}
        </div>
      </StripMenuContext>
    </div>
  );
}
