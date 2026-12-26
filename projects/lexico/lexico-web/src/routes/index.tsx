import { createFileRoute, redirect } from "@tanstack/react-router";

import { validateDictionarySearch } from "../components/dictionary-page/dictionary-page.utilities";

import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    redirect({
      search: validateDictionarySearch({}),
      throw: true,
      to: "/dictionary",
    });
  },
  component: IndexPage,
});

// 🧩 Component

/**
 * Renders the landing page's heading.
 */
function IndexPage(): ReactNode {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section>
      <h1>LexicoWeb</h1>
    </section>
  );
}
