import { Spinner } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the DictionaryPending component.
 */
export interface DictionaryPendingProperties {
  className?: string;
}

// 🧩 Component

/**
 * What the dictionary shows while its first read is slow.
 */
export function DictionaryPending(
  properties: Readonly<DictionaryPendingProperties>,
): ReactNode {
  // No box of its own, so that the section is what the page lays out.
  const { className = "contents" } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="dictionary-pending"
    >
      <section className="flex justify-center p-8 max-md:pt-10">
        <h1 className="sr-only">Dictionary</h1>
        <Spinner />
      </section>
    </div>
  );
}
