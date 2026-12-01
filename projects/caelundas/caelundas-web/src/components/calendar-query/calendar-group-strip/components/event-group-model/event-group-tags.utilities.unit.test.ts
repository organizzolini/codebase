import { describe, expect, it } from "vitest";

import { createEventGroupFields } from "./event-group-fields.utilities";
import {
  listChildTags,
  pluralize,
  summarizeTags,
} from "./event-group-tags.utilities";

const [BODY] = createEventGroupFields([
  {
    id: "body",
    name: "Body",
    values: [
      { count: 9, depth: 1, id: "planet", name: "Planet", path: "Planet" },
      {
        count: 5,
        depth: 2,
        id: "inner",
        name: "Inner",
        path: "Planet / Inner",
      },
      {
        count: 2,
        depth: 3,
        id: "jupiter",
        name: "Jupiter",
        path: "Planet / Inner / Jupiter",
      },
      {
        count: 2,
        depth: 2,
        id: "neptune",
        name: "Neptune",
        path: "Planet / Neptune",
      },
      {
        count: 2,
        depth: 1,
        id: "social",
        name: "Social",
        path: "Social",
      },
      {
        alsoUnder: ["Planet / Inner"],
        count: 2,
        depth: 2,
        id: "jupiter",
        name: "Jupiter",
        path: "Social / Jupiter",
      },
    ],
  },
]);

if (BODY === undefined) {
  throw new Error("The fixture has a field.");
}

describe("tags of a group level", () => {
  describe(listChildTags, () => {
    it("lists the tags directly beneath a tag, or the root", () => {
      expect(listChildTags(BODY, "planet")).toStrictEqual(["inner", "neptune"]);
      expect(listChildTags(BODY)).toStrictEqual(["planet", "social"]);
      expect(listChildTags(BODY, "neptune")).toStrictEqual([]);
    });
  });

  describe(pluralize, () => {
    it("changes a consonant and y to ies, and adds an s otherwise", () => {
      expect(pluralize("Body")).toBe("Bodies");
      expect(pluralize("Planet")).toBe("Planets");
      expect(pluralize("Day")).toBe("Days");
    });
  });

  describe(summarizeTags, () => {
    it("names one tag by itself, with its name listed", () => {
      expect(summarizeTags(BODY, ["neptune"])).toMatchObject({
        label: "Neptune",
        names: ["Neptune"],
      });
    });

    it("counts every tag as the plural of the root", () => {
      const every = BODY.values.map((value) => value.id);

      expect(summarizeTags(BODY, every).label).toBe("5 Bodies");
      expect(summarizeTags(BODY, every).icon).toBe(BODY.icon);
    });

    it("counts under the nearest tag above all of them, through each tag's shortest path", () => {
      expect(summarizeTags(BODY, ["inner", "neptune"]).label).toBe(
        "2 of 3 Planets",
      );
      // Jupiter's shortest path is the one under Social, so that is its ancestry.
      expect(summarizeTags(BODY, ["jupiter", "social"]).label).toBe(
        "2 Socials",
      );
      expect(summarizeTags(BODY, ["jupiter", "neptune"]).label).toBe(
        "2 of 5 Bodies",
      );
    });
  });
});
