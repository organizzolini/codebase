import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryMenuTree } from "../query-menu-tree/query-menu-tree";

import { QueryButton } from "./components/query-button/query-button";
import { QueryStripFacet } from "./components/query-strip-facet/query-strip-facet";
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
   * Joined to the opener, as the date navigator is.
   */
  extras?: ReactNode;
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
  const { className = "contents", extras, fold, model } = properties;
  const { closeOnPick, facets, hint, icon: Icon, menu, names, title } = model;

  // 🪝 Hooks
  const [openKey, setOpenKey] = useState<string | undefined>();

  // 🏗 Setup

  // 💪 Handlers
  const toMenu = (
    source: QueryMenuModel,
    key: string,
    closes: boolean | undefined = closeOnPick,
  ): QueryMenuModel => ({
    ...source,
    onValueChange: (next) => {
      source.onValueChange(next);

      if (closes === true) {
        setOpenKey((current) => (current === key ? undefined : current));
      }
    },
  });
  const toOpenChange = (key: string) => (open: boolean) => {
    setOpenKey((current) =>
      open ? key : current === key ? undefined : current,
    );
  };

  const drawn: ReactNode[] = [];
  const pinned: ReactNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const facet of facets) {
    const node = (
      <QueryStripFacet
        key={facet.key}
        facet={facet}
        onOpenChange={toOpenChange}
        openKey={openKey}
        toMenu={toMenu}
      />
    );

    drawn.push(node);

    if (facet.pinned === true) {
      pinned.push(node);
    }
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-strip-view"
    >
      <QueryStrip
        extras={extras}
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
        pinned={pinned}
        title={title}
      >
        {drawn}
      </QueryStrip>
    </div>
  );
}
