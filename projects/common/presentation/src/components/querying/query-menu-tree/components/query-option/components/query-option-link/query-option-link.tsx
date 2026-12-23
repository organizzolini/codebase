import { useRender } from "@base-ui/react/use-render";

import type { CSSProperties, ReactElement, ReactNode } from "react";

// 🔖 Type

/** The element a row is drawn inside, and the row's content. */
export interface QueryOptionLinkProperties {
  children: ReactNode;
  className?: string | undefined;
  render: ReactElement;
  style?: CSSProperties | undefined;
}

// 🧩 Component

/**
 * Renders a row's content inside the caller's element, as a router's link.
 */
export function QueryOptionLink(
  properties: Readonly<QueryOptionLinkProperties>,
): ReactNode {
  const { children, className = "contents", render, style } = properties;

  // 🪝 Hooks
  const link = useRender({
    props: {
      children,
      className:
        "flex min-w-0 flex-1 items-center gap-2 self-stretch py-1 pe-2 outline-none",
      "data-slot": "query-option-link",
      style,
      // The row is the tree's tab stop.
      tabIndex: -1,
    },
    render,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-link"
    >
      {link}
    </div>
  );
}
