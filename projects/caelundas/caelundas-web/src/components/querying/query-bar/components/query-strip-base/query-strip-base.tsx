import { StripFoldButton } from "./components/strip-fold-button/strip-fold-button";
import { StripFoldContext } from "./query-strip-base.constants";
import { toFoldedStrip } from "./query-strip-base.utilities";

import type { StripFold } from "./query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The chips, their fold, the names it lists, and the title.
 */
export interface QueryStripBaseProperties {
  children: ReactNode;
  fold: StripFold | undefined;
  names: readonly string[];
  title: string;
}

// 🧩 Component

/**
 * Renders a strip's chips, whose menus fold the strip, or, once folded, the one button counting them.
 */
export function QueryStripBase(
  properties: Readonly<QueryStripBaseProperties>,
): ReactNode {
  const { children, fold, names, title } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const folded = toFoldedStrip(fold, names.length);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <StripFoldContext value={fold?.onFold}>
      {folded === undefined ? (
        children
      ) : (
        <StripFoldButton
          names={names}
          onUnfold={folded.onUnfold}
          title={title}
        />
      )}
    </StripFoldContext>
  );
}
