import { QUERY_MENU_MATCH_LIMIT } from "../../../../../../../query-menu-tree/query-menu-tree.constants";
import { VALUED_STRIPS } from "../../../../../../query-bar.constants";

import type {
  Attribute,
  AttributeView,
} from "../../../../attribute-menu.types";
import type { UseAttributeMatchesResult } from "./use-attribute-matches.types";

// 🧩 Hook

/**
 * Lists the attributes and values a menu search matches.
 */
export function useAttributeMatches(): UseAttributeMatchesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listMatches };
}

// 🔏 Private Functions

/**
 * Every listed node whose name holds the text, in menu order, with the names
 * above it. Cut where a menu search is.
 */
function listMatches(
  view: AttributeView,
  text: string,
): { isCut: boolean; paths: { path: string[]; trail: string }[] } {
  const wanted = text.trim().toLowerCase();
  const paths: { path: string[]; trail: string }[] = [];

  for (const { above, node } of wanted === "" ? [] : toListed(view)) {
    if (!node.name.toLowerCase().includes(wanted)) continue;

    if (paths.length === QUERY_MENU_MATCH_LIMIT) return { isCut: true, paths };

    const path: string[] = [];
    const names: string[] = [];

    for (const { name, slug } of above) {
      path.push(slug);
      names.push(name);
    }

    paths.push({ path: [...path, node.slug], trail: names.join(" › ") });
  }

  return { isCut: false, paths };
}

/** Every node a strip lists, depth first, with those above it. */
function toListed({
  index,
  strip,
}: AttributeView): { above: Attribute[]; node: Attribute }[] {
  const listed: { above: Attribute[]; node: Attribute }[] = [];
  const waiting: { above: Attribute[]; node: Attribute }[] = [];

  // Pushed last first, so that they are popped in menu order.
  for (let at = index.roots.length - 1; at >= 0; at--) {
    const node = index.roots.at(at);

    if (node) waiting.push({ above: [], node });
  }

  for (let next = waiting.pop(); next; next = waiting.pop()) {
    const { above, node } = next;

    if (!index.offered[strip].has(node.slug)) continue;

    listed.push(next);

    const isDeeper = above.length < (VALUED_STRIPS.has(strip) ? 2 : 1);
    const children = isDeeper ? (index.children.get(node.slug) ?? []) : [];

    for (let at = children.length - 1; at >= 0; at--) {
      const child = children.at(at);

      if (child) waiting.push({ above: [...above, node], node: child });
    }
  }

  return listed;
}
