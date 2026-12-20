import { iconNames } from "lucide-react/dynamic";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DURATION_UNITS } from "../../../tag-paths/tag-dimensions.constants";
import {
  CONTEXT_TAG_MAPS,
  SHARED_TAG_MAP,
} from "../../../tag-paths/tag-map.constants";

import { TAG_EXTRA_PARENTS } from "./tag-metadata-parents.constants";
import { TAG_MENU_EXCLUSIONS } from "./tag-metadata.constants";
import { TagMetadataService } from "./tag-metadata.service";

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

describe(TagMetadataService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagMetadataService);

    expect(instance).toBeInstanceOf(TagMetadataService);
  });

  const subject = new TagMetadataService();

  describe("tagMenuFlags", () => {
    it("offers a tag an event carries in Filter and Group, not Sort", () => {
      expect(subject.tagMenuFlags(["Sign", "Zodiac", "Aries"])).toStrictEqual({
        isDefaultGroup: true,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: false,
      });

      for (const marker of ["Mercurian", "Venusian", "Martian"]) {
        expect(
          subject.tagMenuFlags(["Planetary", "Synodic", marker]),
        ).toStrictEqual({
          isDefaultGroup: true,
          isFilterable: true,
          isGroupable: true,
          isSelectable: true,
          isSortable: false,
        });
      }
    });

    it("offers a header no event carries in Group and Sort alone", () => {
      expect(subject.tagMenuFlags(["Sign", "Zodiac", "Element"])).toStrictEqual(
        {
          isDefaultGroup: true,
          isFilterable: false,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
        },
      );
    });

    it("keeps a header out of Filter, and its values in, unless a view names it", () => {
      for (const path of [
        ["Sign", "Transit", "Half"],
        ["Yearly", "Season"],
        ["Aspect", "Simple", "Minor"],
      ]) {
        expect(subject.tagMenuFlags(path).isFilterable).toBe(false);
      }

      expect(
        subject.tagMenuFlags(["Yearly", "Interval", "Post-Beltane"])
          .isFilterable,
      ).toBe(true);
      expect(subject.tagMenuFlags(["Yearly", "Interval"]).isFilterable).toBe(
        true,
      );
    });

    it("offers only the leaves of Sign Transit for filtering", () => {
      for (const path of [
        ["Sign", "Transit"],
        ["Sign", "Transit", "Decan"],
        ["Sign", "Transit", "Half"],
      ]) {
        expect(subject.tagMenuFlags(path).isFilterable).toBe(false);
      }

      for (const path of [
        ["Sign", "Transit", "Full"],
        ["Sign", "Transit", "Decan", "First Decan"],
        ["Sign", "Transit", "Decan", "Second Decan"],
        ["Sign", "Transit", "Decan", "Third Decan"],
        ["Sign", "Transit", "Half", "First Half"],
        ["Sign", "Transit", "Half", "Second Half"],
      ]) {
        expect(subject.tagMenuFlags(path).isFilterable).toBe(true);
      }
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
        .filter((path) => subject.tagMenuFlags(path).isFilterable);

      expect(offered).toStrictEqual([]);
      expect(
        subject.tagMenuFlags(["Sign", "Dignity", "Fall"]).isGroupable,
      ).toBe(true);
    });

    it("leaves the attribute roots out of the default grouping, and nothing else", () => {
      expect(
        ["Body", "Temporality", "Sign", "Aspect", "Yearly"].filter(
          (root) => !subject.tagMenuFlags([root]).isDefaultGroup,
        ),
      ).toStrictEqual(["Body", "Temporality"]);
      expect(subject.tagMenuFlags(["Body", "Planet"]).isDefaultGroup).toBe(
        true,
      );
    });

    it("keeps Benefic out of the Sort and Select menus but in the Group menu", () => {
      expect(
        subject.tagMenuFlags(["Body", "Planet", "Polarity", "Benefic"]),
      ).toStrictEqual({
        isDefaultGroup: true,
        isFilterable: false,
        isGroupable: true,
        isSelectable: false,
        isSortable: false,
      });
    });

    it("keeps every tag a view filters by in the Filter menu", () => {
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
        ["Temporality", "Progressive"],
        ["Sign", "Transit", "Full"],
        ["Yearly", "Quarters"],
        ["Yearly", "Eighths"],
        ["Yearly", "Hexadecan"],
        ["Yearly", "Interval"],
        ["Yearly", "Helios"],
        ["Sign", "Zodiac", "Aries"],
      ].filter((path) => !subject.tagMenuFlags(path).isFilterable);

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
        .filter((path) => subject.tagMetadata(path).note === null)
        .map((path) => path.join(" / "));

      expect(without).toStrictEqual([]);
    });

    it("gives every node the tag maps can produce an icon lucide has", () => {
      const names: readonly string[] = iconNames;
      const without = generatedPaths()
        .filter((path) => !names.includes(subject.tagMetadata(path).icon ?? ""))
        .map((path) => path.join(" / "));

      expect(without).toStrictEqual([]);
    });

    it("gives a leaf the icon its name calls for over its family's", () => {
      expect(subject.tagMetadata(["Body", "Luminary", "Sun"]).icon).toBe("sun");
      expect(subject.tagMetadata(["Sign", "Dignity", "Domicile"]).icon).toBe(
        "house",
      );
      expect(
        subject.tagMetadata([
          "Planetary",
          "Synodic",
          "Rise and set",
          "Morning Rise",
        ]),
      ).toStrictEqual({
        icon: "sunrise",
        note: "The planet rises in the morning.",
      });
    });

    it("gives an empty path no icon and no note", () => {
      expect(subject.tagMetadata([])).toStrictEqual({ icon: null, note: null });
    });

    it("gives the Planet node its classes' planets beneath it", () => {
      expect(subject.tagMetadata(["Body", "Planet"]).icon).toBe("earth");
      expect(
        subject.tagMetadata(["Body", "Planet", "Inner", "Personal", "Venus"]),
      ).toStrictEqual({
        icon: "user",
        note: expect.any(String) as string,
      });
    });

    it("gives the icon and note of a node with an entry", () => {
      expect(subject.tagMetadata(["Body", "Luminary"])).toStrictEqual({
        icon: "sun-moon",
        note: "The Sun and the Moon.",
      });
    });

    it("gives a leaf the note of its family and the icon of its family", () => {
      expect(
        subject.tagMetadata(["Aspect", "Simple", "Major", "Square"]),
      ).toStrictEqual({
        icon: "star",
        note: "Bodies 90° apart: friction that pushes toward action.",
      });
    });
  });
});
