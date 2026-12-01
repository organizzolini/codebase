import { describe, expect, it } from "vitest";

import { isRootHeading } from "./event-query-submenu.utilities";

import type { EventQueryItem } from "../../event-query-menu.types";

const tag = (root: string, depth: number): EventQueryItem => ({
  checked: false,
  depth,
  id: `${root}-${String(depth)}`,
  label: root,
  onSelect: () => {},
  root,
});

describe(isRootHeading, () => {
  it("heads the first tag of a root that is no row itself", () => {
    expect(isRootHeading(tag("Sign", 1), undefined)).toBe(true);
    expect(isRootHeading(tag("Element", 1), tag("Sign", 2))).toBe(true);
  });

  it("does not repeat the heading within a root, nor head a root row", () => {
    expect(isRootHeading(tag("Sign", 2), tag("Sign", 1))).toBe(false);
    expect(isRootHeading(tag("Sign", 0), undefined)).toBe(false);
  });
});
