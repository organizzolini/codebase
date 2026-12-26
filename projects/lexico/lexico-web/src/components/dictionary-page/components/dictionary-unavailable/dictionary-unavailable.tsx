import { useRouter } from "@tanstack/react-router";

import { Button } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the DictionaryUnavailable component.
 */
export interface DictionaryUnavailableProperties {
  className?: string;
}

// 🧩 Component

/**
 * What the dictionary shows when the API cannot answer, with a retry.
 */
export function DictionaryUnavailable(
  properties: Readonly<DictionaryUnavailableProperties>,
): ReactNode {
  // No box of its own, so that the section is what the page lays out.
  const { className = "contents" } = properties;

  // 🪝 Hooks
  const { invalidate } = useRouter();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="dictionary-unavailable"
    >
      <section className="space-y-4 text-center max-md:pt-10">
        <h1 className="sr-only">Dictionary</h1>
        <p className="text-muted-foreground">
          The dictionary is unavailable right now.
        </p>
        <Button
          onClick={() => {
            void invalidate();
          }}
          variant="outline"
        >
          Try again
        </Button>
      </section>
    </div>
  );
}
