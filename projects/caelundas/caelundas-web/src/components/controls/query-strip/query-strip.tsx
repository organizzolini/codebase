import { ButtonGroup } from "@codebase/presentation";

import { useQueryStripBase } from "../../../hooks/query-strip/use-query-strip-base/use-query-strip-base";
import { useStripLines } from "../../../hooks/query/use-fold-query/hooks/use-strip-lines/use-strip-lines";

import { QueryFacetFoldedButton } from "./components/query-facet/components/query-facet-folded-button/query-facet-folded-button";
import {
  QUERY_STRIP_CLASS_NAME,
  QUERY_STRIP_FOLDED_CLASS_NAME,
  QUERY_STRIP_HEAD_CLASS_NAME,
} from "./query-strip.constants";

import type { StripFold } from "../../querying/query-bar/components/query-strip-base/query-strip-base.types";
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
   * Joined to the opener, as the date navigator is.
   */
  extras?: ReactNode;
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
  const { children, className, extras, fold, names, opener, pinned, title } =
    properties;

  // 🪝 Hooks
  const { reference } = useStripLines();
  const { isStripAttached, toFoldedStrip } = useQueryStripBase();

  // 🏗 Setup
  const folded = toFoldedStrip(fold, names.length);
  const facetsFollow = folded === undefined;
  const isAttached = isStripAttached(extras, folded, facetsFollow);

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
          <ButtonGroup data-strip-trigger="">{opener}</ButtonGroup>
          {extras}
          {folded === undefined ? null : (
            <QueryFacetFoldedButton
              className={QUERY_STRIP_FOLDED_CLASS_NAME}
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
