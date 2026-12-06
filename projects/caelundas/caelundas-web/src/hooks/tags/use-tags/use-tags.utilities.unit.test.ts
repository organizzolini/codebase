import { describe, expect, it } from "vitest";

import {
  findPickedBranches,
  focusSibling,
  toggleCovered,
  toggleListed,
} from "./use-tags.utilities";

import type { TagCheckState } from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

function createRow(list: HTMLElement, name: string): HTMLElement {
  const row = document.createElement("div");

  row.setAttribute("role", "option");
  row.tabIndex = 0;
  row.textContent = name;
  list.append(row);

  return row;
}

/**
 * A tag list of two rows, as the editor draws it.
 */
function renderRows(): {
  first: HTMLElement;
  list: HTMLElement;
  second: HTMLElement;
} {
  const list = document.createElement("div");

  list.dataset["testid"] = "filter-tag-editor";
  document.body.replaceChildren(list);

  return {
    first: createRow(list, "aspect"),
    list,
    second: createRow(list, "trine"),
  };
}

describe("tag picker helpers", () => {
  describe(focusSibling, () => {
    it("moves focus a number of rows along the list", () => {
      const { first, second } = renderRows();

      focusSibling(first, 1);

      expect(document.activeElement).toBe(second);
    });

    it("looks among the siblings when the list is not the tag editor", () => {
      const parent = document.createElement("div");
      const first = createRow(parent, "aspect");
      const second = createRow(parent, "trine");

      document.body.replaceChildren(parent);
      focusSibling(first, 1);

      expect(document.activeElement).toBe(second);
    });

    it("does nothing for an element with no list", () => {
      const orphan = document.createElement("div");

      document.body.replaceChildren();
      focusSibling(orphan, 1);

      expect(document.activeElement).toBe(document.body);
    });

    it("moves focus from outside the rows to the first row", () => {
      const { first, list } = renderRows();
      const search = document.createElement("input");

      list.append(search);
      focusSibling(search, 0);

      expect(document.activeElement).toBe(first);
    });
  });

  describe(toggleListed, () => {
    it("adds a tag that is not picked and removes one that is", () => {
      expect(toggleListed(["a"], "b")).toStrictEqual(["a", "b"]);
      expect(toggleListed(["a", "b"], "a")).toStrictEqual(["b"]);
    });
  });

  describe(toggleCovered, () => {
    const option = (value: string, depth: number): FilterOption => ({
      data: { depth, name: value },
      label: value,
      value,
    });
    const tree = [
      option("aspect", 0),
      option("major", 1),
      option("square", 2),
      option("trine", 2),
      option("minor", 1),
      option("quintile", 2),
    ];
    const descendants = ["major", "square", "trine", "minor", "quintile"];
    const leaves = ["square", "trine", "quintile"];

    it("adds every tag of a relation when some are not picked", () => {
      expect(
        toggleCovered({ cascade: true, selected: ["square"], tree }, leaves),
      ).toStrictEqual(["aspect"]);
    });

    it("clears the descendants when a covering parent holds the pick", () => {
      expect(
        toggleCovered(
          { cascade: true, selected: ["aspect"], tree },
          descendants,
        ),
      ).toStrictEqual([]);
    });

    it("clears only the leaves a parent covered, keeping the rest picked", () => {
      expect(
        toggleCovered({ cascade: true, selected: ["aspect"], tree }, leaves),
      ).toStrictEqual([]);
      expect(
        toggleCovered(
          { cascade: true, selected: ["major", "quintile"], tree },
          ["square"],
        ),
      ).toStrictEqual(["trine", "minor"]);
    });

    it("toggles the listed picks alone when picks do not cascade", () => {
      expect(
        toggleCovered({ cascade: false, selected: ["major"], tree }, leaves),
      ).toStrictEqual(["major", ...leaves]);
      expect(
        toggleCovered(
          { cascade: false, selected: ["major", ...leaves], tree },
          leaves,
        ),
      ).toStrictEqual(["major"]);
    });

    it("clears every leaf when all are picked one by one", () => {
      expect(
        toggleCovered({ cascade: true, selected: leaves, tree }, leaves),
      ).toStrictEqual([]);
    });

    it("picks a whole level from nothing", () => {
      expect(
        toggleCovered({ cascade: true, selected: [], tree }, leaves),
      ).toStrictEqual(["aspect"]);
    });
  });

  describe(findPickedBranches, () => {
    const option = (value: string, depth: number): FilterOption => ({
      data: { depth, name: value },
      label: value,
      value,
    });
    const tree = [
      option("aspect", 0),
      option("major", 1),
      option("square", 2),
      option("minor", 1),
    ];

    it("opens the branches that are picked or hold a pick, and no leaf", () => {
      const states = new Map<string, TagCheckState>([
        ["aspect", "partial"],
        ["major", "partial"],
        ["minor", "unchecked"],
        ["square", "checked"],
      ]);

      expect([...findPickedBranches(tree, states)].toSorted()).toStrictEqual([
        "aspect",
        "major",
      ]);
    });
  });
});
