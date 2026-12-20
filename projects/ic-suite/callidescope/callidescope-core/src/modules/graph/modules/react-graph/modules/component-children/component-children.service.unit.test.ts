import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComponentChildrenService } from "./component-children.service";

import type { ReactNode } from "../../../../graph.types";

function buildNode(
  tagName: string,
  children: readonly ReactNode[] = [],
): ReactNode {
  return {
    children,
    kind: "dom-element",
    location: { column: 1, filePath: "src/example.tsx", line: 1 },
    tagName,
    targetId: undefined,
  };
}

describe(ComponentChildrenService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComponentChildrenService);

    expect(instance).toBeInstanceOf(ComponentChildrenService);
  });

  it("appends passed children at the template root when slot is root", () => {
    const root = buildNode("header");
    const child = buildNode("section");
    const result = new ComponentChildrenService().attachChildren({
      children: [child],
      roots: [root],
      slot: "root",
    });

    expect(result).toStrictEqual({ found: true, roots: [root, child] });
  });

  it("attaches children at a nested slot while preserving sibling identities", () => {
    const aside = buildNode("aside");
    const main = buildNode("main");
    const wrapper = buildNode("div", [aside, main]);
    const child = buildNode("section");
    const result = new ComponentChildrenService().attachChildren({
      children: [child],
      roots: [wrapper],
      slot: main,
    });

    expect(result.found).toBe(true);
    expect(result.roots[0]?.children[0]).toBe(aside);
    expect(result.roots[0]?.children[1]?.children).toStrictEqual([child]);
  });

  it("reports found false when the slot node is absent from the template", () => {
    const root = buildNode("main");
    const missing = buildNode("article");
    const result = new ComponentChildrenService().attachChildren({
      children: [buildNode("span")],
      roots: [root],
      slot: missing,
    });

    expect(result).toStrictEqual({ found: false, roots: [root] });
  });
});
