import { iconNames } from "lucide-react/dynamic";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildTagPathsService } from "../../../../../../../testing/support/tag-paths";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { bodies } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  ASTEROID_SUBGROUPS,
  BODY_CLASS_BY_BODY,
} from "../../../tag-paths/tag-dimensions.constants";
import { tagSlugPath } from "../../tags.utilities";

import {
  GROUPABLE_TAGS,
  GROUPED_ONLY_TAGS,
  TAG_MENU_EXCLUSIONS,
  TAG_METADATA,
} from "./tag-metadata.constants";
import { TagMetadataService } from "./tag-metadata.service";

const tagPaths = buildTagPathsService();

/** Every path the known taxonomy can produce, each with its ancestors. */
function generatedPaths(): readonly (readonly [string, ...string[]])[] {
  return tagPaths.knownTagPaths();
}

describe(TagMetadataService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagMetadataService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(TagMetadataService);
  });

  const subject = new TagMetadataService(new EphemerisConstantsService());
  const { childRanks } = tagPaths;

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

    it("keeps a header out of Filter, and its values in, unless a view or user filters by it", () => {
      for (const path of [
        ["Sign", "Transit", "Half"],
        ["Yearly", "Season"],
        ["Aspect", "Harmonic"],
      ]) {
        expect(subject.tagMenuFlags(path).isFilterable).toBe(false);
      }

      for (const path of [
        ["Aspect", "Simple", "Major"],
        ["Aspect", "Simple", "Minor"],
        ["Aspect", "Simple", "Specialty"],
        ["Aspect", "Compound", "Triple"],
        ["Aspect", "Compound", "Quadruple"],
        ["Aspect", "Compound", "Quintuple"],
        ["Aspect", "Compound", "Sextuple"],
        ["Aspect", "Compound", "Stellium"],
        ["Aspect", "Compound", "Focal Body"],
      ]) {
        expect(subject.tagMenuFlags(path).isFilterable).toBe(true);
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
        ["Yearly", "Wheel"],
        ["Yearly", "Light"],
        ["Yearly", "Helios"],
        ["Sign", "Zodiac", "Aries"],
      ].filter((path) => !subject.tagMenuFlags(path).isFilterable);

      expect(named).toStrictEqual([]);
    });

    it("excludes only paths the tag maps can produce", () => {
      const known = new Set(generatedPaths().map((path) => tagSlugPath(path)));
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
        .map((path) => tagSlugPath(path));

      expect(without).toStrictEqual([]);
    });

    it("gives every node the tag maps can produce an icon lucide has", () => {
      const names: readonly string[] = iconNames;
      const without = generatedPaths()
        .filter((path) => !names.includes(subject.tagMetadata(path).icon ?? ""))
        .map((path) => tagSlugPath(path));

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

  describe("asteroid tag groups", () => {
    const groups = [
      "body_asteroid_centaur",
      "body_asteroid_main-belt",
      "body_asteroid_trans-neptunian",
    ];

    it("gives each group a note and an icon", () => {
      for (const group of groups) {
        expect(TAG_METADATA[group]).toBeDefined();
      }
    });

    it("makes each group groupable, and leaves it out of Filter as body_asteroid is", () => {
      for (const group of groups) {
        expect(GROUPABLE_TAGS.has(group)).toBe(true);
        expect(GROUPED_ONLY_TAGS.has(group)).toBe(false);
      }
    });

    it("ranks the groups, then the classical asteroids, then centaurs and outer minor planets by discovery", () => {
      expect(childRanks["body_asteroid"]).toStrictEqual([
        ...ASTEROID_SUBGROUPS,
        "Ceres",
        "Pallas",
        "Juno",
        "Vesta",
        "Astraea",
        "Hebe",
        "Hygiea",
        "Chiron",
        "Pholus",
        "Nessus",
        "Typhon",
        "Ixion",
        "Quaoar",
        "Sedna",
        "Orcus",
        "Haumea",
        "Eris",
        "Makemake",
        "Gonggong",
      ]);
      expect(childRanks["body_asteroid_centaur"]).toStrictEqual([
        "Chiron",
        "Pholus",
        "Nessus",
        "Typhon",
      ]);
    });
  });
  describe("point tag groups", () => {
    const groups = [
      "body_point_lunar",
      "body_point_solar-apsis",
      "body_point_planetary-node",
      "body_point_planetary-apsis",
      "body_point_planetary-focus",
      "body_point_deep-sky",
    ];

    it("gives each group a note and an icon", () => {
      for (const group of groups) {
        expect(TAG_METADATA[group]).toBeDefined();
        expect(iconNames).toContain(TAG_METADATA[group]?.[0]);
      }
    });

    it("makes each group groupable, and leaves it out of Filter as body_point is", () => {
      for (const group of groups) {
        expect(GROUPABLE_TAGS.has(group)).toBe(true);
        expect(GROUPED_ONLY_TAGS.has(group)).toBe(false);
      }
    });

    it("ranks the groups beneath body_point", () => {
      for (const group of groups) {
        expect(
          childRanks["body_point"]?.map((name) =>
            tagSlugPath(["Body", "Point", name]),
          ),
        ).toContain(group);
      }
    });

    it("notes and icons every point", () => {
      const points = bodies.filter(
        (body) => BODY_CLASS_BY_BODY[body][0] === "Point",
      );

      for (const point of points) {
        const metadata = subject.tagMetadata([
          "Body",
          "Point",
          new EphemerisConstantsService().bodyDisplayName(point),
        ]);

        expect(metadata.note).not.toBeNull();
        expect(metadata.icon).not.toBeNull();
      }
    });

    it("words a planet's orbital point note from the planet and the point", () => {
      expect(
        subject.tagMetadata(["Body", "Point", "Mars North Node"]).note,
      ).toContain("Mars");
      expect(
        subject.tagMetadata(["Body", "Point", "Mars Empty Focus"]).note,
      ).toContain("focus");
    });
  });
});
