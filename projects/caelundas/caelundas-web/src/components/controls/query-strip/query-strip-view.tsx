import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryMenuTree } from "../query-menu-tree/query-menu-tree";

import { QueryButton } from "./components/query-button/query-button";
import { QueryFacet } from "./components/query-facet/query-facet";
import { QueryStrip } from "./query-strip";
import {
  QUERY_STRIP_MENU_CLASS_NAME,
  QUERY_STRIP_OPENER_KEY,
} from "./query-strip.constants";

import type { StripFold } from "../../querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { QueryMenuModel, QueryStripModel } from "./query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A strip's model and its fold. */
export interface QueryStripViewProperties {
  className?: string;
  /**
   * How the strip folds; it does not when absent.
   */
  fold?: StripFold | undefined;
  model: QueryStripModel;
}

// 🧩 Component

/**
 * Renders a strip's model: the opener with its tree, then each facet with its tree and ellipsis.
 */
export function QueryStripView(
  properties: Readonly<QueryStripViewProperties>,
): ReactNode {
  const { className = "contents", fold, model } = properties;
  const { closeOnPick, facets, hint, icon: Icon, menu, names, title } = model;

  // 🪝 Hooks
  const [openKey, setOpenKey] = useState<string | undefined>();

  // 🏗 Setup

  // 💪 Handlers
  const toMenu = (source: QueryMenuModel, key: string): QueryMenuModel => ({
    ...source,
    onValueChange: (next) => {
      source.onValueChange(next);

      if (closeOnPick === true) {
        setOpenKey((current) => (current === key ? undefined : current));
      }
    },
  });
  const toOpenChange = (key: string) => (open: boolean) => {
    setOpenKey((current) =>
      open ? key : current === key ? undefined : current,
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-strip-view"
    >
      <QueryStrip
        fold={fold}
        names={names}
        opener={
          <Popover
            onOpenChange={toOpenChange(QUERY_STRIP_OPENER_KEY)}
            open={openKey === QUERY_STRIP_OPENER_KEY}
          >
            <PopoverTrigger
              render={
                <QueryButton
                  hint={hint}
                  icon={<Icon aria-hidden="true" />}
                  title={title}
                />
              }
            />
            <PopoverContent
              align="start"
              aria-label={`${title} menu`}
              className={QUERY_STRIP_MENU_CLASS_NAME}
            >
              <QueryMenuTree {...toMenu(menu, QUERY_STRIP_OPENER_KEY)} />
            </PopoverContent>
          </Popover>
        }
        title={title}
      >
        {facets.map((facet) => (
          <QueryFacet
            key={facet.key}
            button={{
              direction: facet.direction,
              icon: facet.icon,
              label: facet.label,
              title: facet.title,
            }}
            ellipsis={
              facet.ellipsis === undefined
                ? undefined
                : { ...facet.ellipsis, label: facet.title ?? facet.label }
            }
            menu={
              facet.menu === undefined ? undefined : (
                <QueryMenuTree {...toMenu(facet.menu, facet.key)} />
              )
            }
            onOpenChange={toOpenChange(facet.key)}
            open={openKey === facet.key}
          />
        ))}
      </QueryStrip>
    </div>
  );
}
