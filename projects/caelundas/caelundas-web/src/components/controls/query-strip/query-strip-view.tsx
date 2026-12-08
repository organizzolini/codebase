import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryMenuTree } from "../query-menu-tree/query-menu-tree";

import { QueryButton } from "./components/query-button/query-button";
import { QueryFacet } from "./components/query-facet/query-facet";
import { QueryStrip } from "./query-strip";
import { QUERY_STRIP_MENU_CLASS_NAME } from "./query-strip.constants";

import type { StripFold } from "../../querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { QueryStripModel } from "./query-strip.types";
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
  const { facets, hint, icon: Icon, menu, names, title } = model;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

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
          <Popover>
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
              <QueryMenuTree {...menu} />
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
                <QueryMenuTree {...facet.menu} />
              )
            }
          />
        ))}
      </QueryStrip>
    </div>
  );
}
