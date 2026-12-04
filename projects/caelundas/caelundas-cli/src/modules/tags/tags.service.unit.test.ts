import { iconNames } from "lucide-react/dynamic";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TAG_MENU_EXCLUSIONS } from "./modules/tag-metadata/tag-metadata-flags.constants";
import { TAG_EXTRA_PARENTS } from "./modules/tag-metadata/tag-metadata-parents.constants";
import { DURATION_UNITS } from "./tag-dimensions.constants";
import { CONTEXT_TAG_MAPS, SHARED_TAG_MAP } from "./tag-map.constants";
import { TagsService } from "./tags.service";

/** Every path the tag maps can produce, each with its ancestors. */
function generatedPaths(): string[][] {
  const paths = new Map<string, string[]>();
  const add = (path: readonly string[]): void => {
    for (let length = 1; length <= path.length; length += 1) {
      const prefix = path.slice(0, length);
      paths.set(prefix.join(" / "), prefix);
    }
  };

  for (const map of [SHARED_TAG_MAP, ...Object.values(CONTEXT_TAG_MAPS)]) {
    for (const nodes of Object.values(map)) {
      for (const node of nodes) {
        add(node);
      }
    }
  }

  add(["Sign", "Transit", "Full"]);
  add(["Body", "Planet", "Polarity"]);

  for (const dignity of [
    "Detriment",
    "Domicile",
    "Exaltation",
    "Fall",
    "Peregrine",
  ]) {
    add(["Sign", "Dignity", dignity]);
  }

  for (const type of ["Annular", "Partial", "Total"]) {
    add(["Eclipse", "Solar", type]);
  }

  for (const type of ["Partial", "Total"]) {
    add(["Eclipse", "Lunar", type]);
  }

  for (const [unit] of DURATION_UNITS) {
    add(["Temporality", "Progressive", unit]);
  }

  add(["Temporality", "Perfective"]);
  add(["Temporality", "Progressive"]);

  return [...paths.values()];
}

describe(TagsService, () => {
  let service: TagsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TagsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService);

    expect(instance).toBeInstanceOf(TagsService);
  });

  describe("tagMenuFlags", () => {
    it("offers a tag an event carries in Filter and Group, not Sort", () => {
      expect(service.tagMenuFlags(["Sign", "Zodiac", "Aries"])).toStrictEqual({
        isDefaultGroup: true,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: false,
      });
    });

    it("offers a header no event carries in Group and Sort alone", () => {
      expect(service.tagMenuFlags(["Sign", "Element"])).toStrictEqual({
        isDefaultGroup: true,
        isFilterable: false,
        isGroupable: true,
        isSelectable: true,
        isSortable: true,
      });
    });

    it("keeps a header out of Filter, and its values in, unless a preset names it", () => {
      for (const path of [
        ["Sign", "Transit", "Half"],
        ["Yearly", "Season"],
        ["Aspect", "Simple", "Minor"],
      ]) {
        expect(service.tagMenuFlags(path).isFilterable).toBe(false);
      }

      expect(
        service.tagMenuFlags(["Yearly", "Interval", "Post-Beltane"])
          .isFilterable,
      ).toBe(true);
      expect(service.tagMenuFlags(["Yearly", "Interval"]).isFilterable).toBe(
        true,
      );
    });

    it("keeps Dignity and its values out of the Filter menu, as a dignity belongs to a planet and a sign together, and offers them to Group and Sort", () => {
      const offered = [
        "",
        "Detriment",
        "Domicile",
        "Exaltation",
        "Fall",
        "Peregrine",
      ]
        .map((name) => ["Sign", "Dignity", name].filter(Boolean))
        .filter((path) => service.tagMenuFlags(path).isFilterable);

      expect(offered).toStrictEqual([]);
      expect(
        service.tagMenuFlags(["Sign", "Dignity", "Fall"]).isGroupable,
      ).toBe(true);
    });

    it("leaves the attribute roots out of the default grouping, and nothing else", () => {
      expect(
        ["Body", "Temporality", "Sign", "Aspect", "Yearly"].filter(
          (root) => !service.tagMenuFlags([root]).isDefaultGroup,
        ),
      ).toStrictEqual(["Body", "Temporality"]);
      expect(service.tagMenuFlags(["Body", "Planet"]).isDefaultGroup).toBe(
        true,
      );
    });

    it("keeps Benefic out of the Sort and Select menus but in the Group menu", () => {
      expect(
        service.tagMenuFlags(["Body", "Planet", "Polarity", "Benefic"]),
      ).toStrictEqual({
        isDefaultGroup: true,
        isFilterable: false,
        isGroupable: true,
        isSelectable: false,
        isSortable: false,
      });
    });

    it("keeps every tag a preset or view filters by in the Filter menu", () => {
      const named = [
        ["Aspect", "Simple"],
        ["Aspect", "Simple", "Major"],
        ["Daily", "Lunar"],
        ["Daily", "Solar"],
        ["Daily", "Twilight"],
        ["Eclipse", "Lunar"],
        ["Eclipse", "Solar"],
        ["Lunar", "Apsides"],
        ["Lunar", "Phase"],
        ["Planetary", "Direction"],
        ["Planetary", "Synodic"],
        ["Planetary", "Synodic Stage"],
        ["Temporality", "Progressive"],
        ["Sign", "Transit"],
        ["Sign", "Transit", "Full"],
        ["Yearly", "Quarters"],
        ["Yearly", "Eighths"],
        ["Yearly", "Hexadecan"],
        ["Yearly", "Interval"],
        ["Yearly", "Helios"],
        ["Sign", "Zodiac", "Aries"],
      ].filter((path) => !service.tagMenuFlags(path).isFilterable);

      expect(named).toStrictEqual([]);
    });

    it("excludes only paths the tag maps can produce", () => {
      const known = new Set(
        [...generatedPaths(), ...Object.values(TAG_EXTRA_PARENTS).flat()].map(
          (path) => path.join(" / "),
        ),
      );
      const unknown = Object.values(TAG_MENU_EXCLUSIONS)
        .flat()
        .filter((path) => !known.has(path));

      expect(unknown).toStrictEqual([]);
    });
  });

  describe("tagMetadata", () => {
    it("gives every node the tag maps can produce a note", () => {
      const without = generatedPaths()
        .filter((path) => service.tagMetadata(path).note === null)
        .map((path) => path.join(" / "));

      expect(without).toStrictEqual([]);
    });

    it("gives every node the tag maps can produce an icon lucide has", () => {
      const names: readonly string[] = iconNames;
      const without = generatedPaths()
        .filter((path) => !names.includes(service.tagMetadata(path).icon ?? ""))
        .map((path) => path.join(" / "));

      expect(without).toStrictEqual([]);
    });

    it("gives a leaf the icon its name calls for over its family's", () => {
      expect(service.tagMetadata(["Body", "Luminary", "Sun"]).icon).toBe("sun");
      expect(service.tagMetadata(["Sign", "Dignity", "Domicile"]).icon).toBe(
        "house",
      );
      expect(
        service.tagMetadata([
          "Planetary",
          "Synodic",
          "Venusian",
          "Morning Rise",
        ]).icon,
      ).toBe("sunrise");
    });

    it("gives an empty path no icon and no note", () => {
      expect(service.tagMetadata([])).toStrictEqual({ icon: null, note: null });
    });

    it("gives the Planet node its classes' planets beneath it", () => {
      expect(service.tagMetadata(["Body", "Planet"]).icon).toBe("earth");
      expect(
        service.tagMetadata(["Body", "Planet", "Inner", "Personal", "Venus"]),
      ).toStrictEqual({
        icon: "user",
        note: expect.any(String) as string,
      });
    });

    it("gives the icon and note of a node with an entry", () => {
      expect(service.tagMetadata(["Body", "Luminary"])).toStrictEqual({
        icon: "sun-moon",
        note: "The Sun and the Moon.",
      });
    });

    it("gives a leaf the note of its family and the icon of its family", () => {
      expect(
        service.tagMetadata(["Aspect", "Simple", "Major", "Square"]),
      ).toStrictEqual({
        icon: "star",
        note: "Bodies 90° apart: friction that pushes toward action.",
      });
    });
  });

  describe("tagNodeKey", () => {
    it("tells a root from a child of the same name", () => {
      expect(service.tagNodeKey(null, "Mars")).not.toBe(
        service.tagNodeKey("parent", "Mars"),
      );
    });

    it("tells apart children of different parents", () => {
      expect(service.tagNodeKey("planet", "Mars")).not.toBe(
        service.tagNodeKey("sign", "Mars"),
      );
    });
  });

  describe("tagRank", () => {
    it.each([
      [["Sign"], 1],
      [["Aspect"], 3],
      [["Yearly"], 7],
      [["Temporality"], 9],
      [["Sign", "Transit"], 1],
      [["Sign", "Transit", "Full"], 1],
      [["Sign", "Transit", "Decan"], 2],
      [["Sign", "Zodiac"], 2],
      [["Temporality", "Progressive", "Centuries"], 9],
      [["Sign", "Zodiac", "Aries"], 1],
      [["Sign", "Zodiac", "Pisces"], 12],
      [["Body", "Luminary", "Moon"], 2],
      [["Daily", "Solar", "Nadir"], 4],
    ])("places %j at %i among its siblings", (path, rank) => {
      expect(service.tagRank(path)).toBe(rank);
    });

    it("gives a node its parent's list does not name 0", () => {
      expect(service.tagRank(["Aspect", "Harmonic", "Harmonic 4"])).toBe(0);
      expect(service.tagRank(["Unknown"])).toBe(0);
    });

    it("gives an empty path 0", () => {
      expect(service.tagRank([])).toBe(0);
    });
  });

  describe("tagPathKey", () => {
    it("tells apart paths whose names join alike", () => {
      expect(service.tagPathKey(["Sign", "Sign"])).not.toBe(
        service.tagPathKey(["Sign Sign"]),
      );
    });
  });

  describe("tagSlug", () => {
    it.each([
      ["Aspect", "aspect"],
      ["Sign Stay", "sign-stay"],
      ["Sign / Sign", "sign-sign"],
      ["  --Mars's  Retrograde!! ", "mars-s-retrograde"],
      ["Decan 2", "decan-2"],
    ])("slugs %s as %s", (name, slug) => {
      expect(service.tagSlug(name)).toBe(slug);
    });

    it("refuses a name with no letters or digits", () => {
      expect(() => service.tagSlug(" / ")).toThrow("no letters or digits");
    });
  });
});
