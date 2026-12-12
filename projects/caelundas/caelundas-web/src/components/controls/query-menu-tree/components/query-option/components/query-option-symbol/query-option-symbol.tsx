import type { ReactNode } from "react";

// 🔖 Type

/**
 * The symbol an option shows before its name.
 */
export interface QueryOptionSymbolProperties {
  className?: string;
  /**
   * The icon or glyph; nothing is drawn when absent.
   */
  symbol?: ReactNode;
}

// 🧩 Component

/**
 * Renders the icon or glyph that leads an option's name.
 */
export function QueryOptionSymbol(
  properties: Readonly<QueryOptionSymbolProperties>,
): ReactNode {
  const { className = "flex shrink-0 items-center [&_svg]:size-4", symbol } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (symbol === undefined || symbol === null) {
    return null;
  }

  // 🎨 Markup
  return (
    <span
      className={className}
      data-testid="query-option-symbol"
    >
      {symbol}
    </span>
  );
}
