import { ButtonGroup } from "@codebase/presentation";

import { useStripLines } from "../../../../../hooks/params/use-query-parameters/hooks/use-folding/hooks/use-strip-lines/use-strip-lines";
import { useQueryStripBase } from "../../../../../hooks/query-strip/use-query-strip-base/use-query-strip-base";

import { StripFoldButton } from "./components/strip-fold-button/strip-fold-button";
import {
  FOLD_BUTTON_CLASS_NAME,
  STRIP_CLASS_NAME,
  STRIP_HEAD_CLASS_NAME,
  StripFoldContext,
} from "./query-strip-base.constants";

import type { StripFold } from "./query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The strip's button, chips, fold and title.
 */
export interface QueryStripBaseProperties {
  /**
   * The chips that follow the head; left out once folded unless `hasChips` says some stay.
   */
  children?: ReactNode;
  className?: string | undefined;
  /**
   * Joined to the button, as the date navigator is.
   */
  extras?: ReactNode;
  fold: StripFold | undefined;
  /**
   * Whether chips follow the head; by default whether the strip is unfolded.
   */
  hasChips?: boolean | undefined;
  names: readonly string[];
  testId: string;
  title: string;
  /**
   * The button that opens the strip's list.
   */
  trigger: ReactNode;
}

// 🧩 Component

/**
 * Renders a strip: its button joined to wrapping chips, or once folded their count.
 */
export function QueryStripBase(
  properties: Readonly<QueryStripBaseProperties>,
): ReactNode {
  const {
    children,
    className,
    extras,
    fold,
    hasChips,
    names,
    testId,
    title,
    trigger,
  } = properties;

  // 🪝 Hooks
  const { reference } = useStripLines();
  const { isStripAttached, toFoldedStrip } = useQueryStripBase();

  // 🏗 Setup
  const folded = toFoldedStrip(fold, names.length);
  const chipsFollow = hasChips ?? folded === undefined;
  const isAttached = isStripAttached(extras, folded, chipsFollow);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <StripFoldContext value={fold?.onFold}>
      <div
        ref={reference}
        aria-label={title}
        className={className}
        data-testid={testId}
        role="group"
      >
        <div
          className={STRIP_CLASS_NAME}
          data-attached={isAttached ? "" : undefined}
        >
          <div
            className={STRIP_HEAD_CLASS_NAME}
            data-strip-item=""
          >
            <ButtonGroup data-strip-trigger="">{trigger}</ButtonGroup>
            {extras}
            {folded === undefined ? null : (
              <StripFoldButton
                className={
                  chipsFollow
                    ? `${FOLD_BUTTON_CLASS_NAME} rounded-r-none!`
                    : FOLD_BUTTON_CLASS_NAME
                }
                names={names}
                onUnfold={folded.onUnfold}
                title={title}
              />
            )}
          </div>
          {chipsFollow ? children : null}
        </div>
      </div>
    </StripFoldContext>
  );
}
