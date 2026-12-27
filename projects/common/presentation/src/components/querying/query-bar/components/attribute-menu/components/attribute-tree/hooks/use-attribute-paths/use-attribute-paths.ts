import type { AttributeView } from "../../../../attribute-menu.types";
import type { UseAttributePathsResult } from "./use-attribute-paths.types";

// 🧩 Hook

/**
 * Lists the paths through an attribute tree.
 */
export function useAttributePaths(): UseAttributePathsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listPaths };
}

// 🔏 Private Functions

/** The roots, or a path's children, that the strip lists. */
function listPaths(
  { index, strip }: AttributeView,
  path: readonly string[],
): { path: string[] }[] {
  const parent = path.at(-1);
  const nodes =
    parent === undefined ? index.roots : (index.children.get(parent) ?? []);
  const paths: { path: string[] }[] = [];

  for (const { slug } of nodes) {
    if (index.offered[strip].has(slug)) paths.push({ path: [...path, slug] });
  }

  return paths;
}
