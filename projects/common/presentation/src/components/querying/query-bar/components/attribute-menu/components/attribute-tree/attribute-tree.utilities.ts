import type { AttributeView } from "../../attribute-menu.types";

// 🌎 Public Functions

/** The roots, or a path's children, that the strip lists. */
export function listPaths(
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

// 🔏 Private Functions
