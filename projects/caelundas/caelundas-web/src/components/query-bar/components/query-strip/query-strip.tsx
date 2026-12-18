import { Children } from "react";

import { ButtonGroup } from "@codebase/presentation";

import { useQueryStrip } from "../../hooks/use-query-strip/use-query-strip";

import { QueryFacetFoldedButton } from "./components/query-facet-folded-button/query-facet-folded-button";
import { useStripLines } from "./hooks/use-strip-lines/use-strip-lines";
import {
  QUERY_FACET_PARTS_CLASS_NAME,
  QUERY_STRIP_CLASS_NAME,
  QUERY_STRIP_HEAD_CLASS_NAME,
} from "./query-strip.constants";

import type { StripFold } from "./query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's opener, facets, fold and title. */
export interface QueryStripProperties {
  /**
   * The facets that follow the head; left out once folded.
   */
  children?: ReactNode;
  className?: string;
  /**
   * How the strip folds; it does not when absent.
   */
  fold: StripFold | undefined;
  /**
   * The names of the facets, which a folded strip counts and lists.
   */
  names: readonly string[];
  /**
   * The button that opens the strip's menu.
   */
  opener: ReactNode;
  /**
   * The facets that stay drawn when the strip is folded.
   */
  pinned?: ReactNode;
  title: string;
}

// 🧩 Component

/**
 * Renders a strip: its opener joined to wrapping facets, or once folded their count.
 */
export function QueryStrip(
  properties: Readonly<QueryStripProperties>,
): ReactNode {
  const {
    children,
    className = "contents",
    fold,
    names,
    opener,
    pinned,
    title,
  } = properties;

  // 🪝 Hooks
  const { reference } = useStripLines();
  const { isStripAttached, toFoldedStrip } = useQueryStrip();

  // 🏗 Setup
  const folded = toFoldedStrip(fold, names.length);
  const facetsFollow = folded === undefined && Children.count(children) > 0;
  const isAttached = isStripAttached(folded, facetsFollow);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={reference}
      aria-label={title}
      className={className}
      data-testid="query-strip"
      role="group"
    >
      <div
        className={QUERY_STRIP_CLASS_NAME}
        data-attached={isAttached ? "" : undefined}
      >
        <div
          className={QUERY_STRIP_HEAD_CLASS_NAME}
          data-strip-item=""
        >
          <ButtonGroup
            className={QUERY_FACET_PARTS_CLASS_NAME}
            data-strip-trigger=""
          >
            {opener}
          </ButtonGroup>
          {folded === undefined ? null : (
            <QueryFacetFoldedButton
              names={names}
              onUnfold={folded.onUnfold}
              title={title}
            />
          )}
        </div>
        {facetsFollow ? children : pinned}
      </div>
    </div>
  );
}
