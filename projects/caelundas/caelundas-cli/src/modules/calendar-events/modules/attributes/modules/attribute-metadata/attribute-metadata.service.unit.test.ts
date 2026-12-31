import { iconNames } from "lucide-react/dynamic";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AttributePathsService } from "../../../attribute-paths/attribute-paths.service";
import { AttributeMapService } from "../../../attribute-paths/modules/attribute-map/attribute-map.service";

import { AttributeMetadataService } from "./attribute-metadata.service";

const subject = new AttributeMetadataService(new EphemerisConstantsService());

const paths = subject.knownAttributePaths();

describe(AttributeMetadataService, () => {
  let attributePathsService: AttributePathsService;

  beforeAll(async () => {
    ({ instance: attributePathsService } = await buildTestingModule(
      AttributePathsService,
      { providers: [EphemerisConstantsService, AttributeMapService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributeMetadataService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(AttributeMetadataService);
  });

  it("declares exactly the fields and values of the snapshot, in rank order", async () => {
    const table = subject.taxonomy.map(
      ({ name, root, values }) =>
        `${root} / ${name}: ${values
          .map((value) =>
            value.section === undefined
              ? value.name
              : `${value.name} [${value.section}]`,
          )
          .join(", ")}`,
    );

    await expect(`${table.join("\n")}\n`).toMatchFileSnapshot(
      "../../../../../../../testing/support/attribute-taxonomy.txt",
    );
  });

  it("puts every field under one of the nine roots, in order", () => {
    expect(subject.roots.map(({ name }) => name)).toStrictEqual([
      "Event",
      "Body",
      "Sign",
      "Aspect",
      "Solar",
      "Lunar",
      "Terrestrial",
      "Planetary",
      "Eclipse",
    ]);
    expect([
      ...new Set(subject.taxonomy.map(({ root }) => root)),
    ]).toStrictEqual(subject.roots.map(({ name }) => name));
  });

  it("stores a root under no menu, with no heading, ranked in order", () => {
    expect(subject.rootFields("Body")).toStrictEqual({
      icon: "globe",
      isDefaultGroup: false,
      isFilterable: false,
      isGroupable: false,
      isSelectable: false,
      isSortable: false,
      note: "The bodies an event involves and their kinds.",
      rank: 2,
      section: null,
    });
  });

  it("is two levels deep, and every field has values", () => {
    expect(paths.filter((path) => path.length > 2)).toStrictEqual([]);
    expect(
      subject.taxonomy.filter(({ values }) => values.length === 0),
    ).toStrictEqual([]);
  });

  it("keys every attribute apart", () => {
    const keys = [
      ...subject.roots.map(({ name }) =>
        attributePathsService.attributeSlugPath(["root", name]),
      ),
      ...paths.map((path) =>
        attributePathsService.attributeSlugPath(path as readonly string[]),
      ),
    ];

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("gives every attribute a note and an icon lucide has", () => {
    const names: readonly string[] = iconNames;
    const without = paths.filter((path) => {
      const { icon, note } = subject.attributeFields(path);

      return !note || !names.includes(icon ?? "");
    });

    expect(without).toStrictEqual([]);
  });

  it("gives the fields with no earlier equivalent an icon no other attribute uses", () => {
    const icons = paths.map((path) => subject.attributeFields(path).icon);
    const shared = [
      "Aspect Type",
      "Body Class",
      "Body Type",
      "Compound Size",
      "Duration",
      "Eclipse Type",
      "Event Type",
      "Sign Portion",
      "Synodic Phase",
      "Year Division",
      "Year Event",
    ].filter(
      (field) =>
        icons.filter((icon) => icon === subject.attributeFields([field]).icon)
          .length > 1,
    );

    expect(shared).toStrictEqual([]);
  });

  it("ranks the Earth between Venus and Mars, a planet of its own icon", () => {
    const { rank: venus } = subject.attributeFields(["Body", "Venus"]);
    const { rank: mars } = subject.attributeFields(["Body", "Mars"]);

    expect(subject.attributeFields(["Body", "Earth"])).toMatchObject({
      icon: "earth",
      isFilterable: true,
      note: "The planet we stand on, whose turning and orbit make its days and years.",
      rank: venus + 1,
      section: "Planets",
    });
    expect(mars).toBe(venus + 2);
  });

  it("offers a field in every menu, and only Event Type and Body by default, but Duration as no column", () => {
    for (const { name } of subject.taxonomy) {
      expect(subject.attributeFields([name])).toMatchObject({
        isDefaultGroup: name === "Event Type" || name === "Body",
        isFilterable: true,
        isGroupable: true,
        isSelectable: name !== "Duration",
        isSortable: name !== "Duration",
      });
    }
  });

  it("offers a value in Filter and Group alone", () => {
    expect(subject.attributeFields(["Body", "Mars"])).toMatchObject({
      isDefaultGroup: false,
      isFilterable: true,
      isGroupable: true,
      isSelectable: false,
      isSortable: false,
      rank: 6,
      section: "Planets",
    });
  });

  it("stores no heading on an attribute, as its root is its heading", () => {
    for (const { name } of subject.taxonomy) {
      expect(subject.attributeFields([name]).section).toBeNull();
    }
  });

  it("keeps an attribute's earlier icon and note", () => {
    expect(subject.attributeFields(["Simple Aspect", "Square"])).toMatchObject({
      icon: "star",
      note: "Bodies 90° apart: friction that pushes toward action.",
    });
    expect(
      subject.attributeFields(["Synodic Phase", "Morning Rise"]),
    ).toMatchObject({
      icon: "sunrise",
      note: "The planet rises in the morning.",
      section: "Rise and Set",
    });
    expect(subject.attributeFields(["Body", "Mars Perihelion"]).icon).toBe(
      "arrow-down-left",
    );
    expect(
      subject.attributeFields(["Body", "Mars Empty Focus"]).note,
    ).toContain("focus");
  });

  it("refuses a path the taxonomy lacks", () => {
    expect(() => subject.attributeFields(["unknown"])).toThrow('"unknown"');
    expect(() => subject.rootOf("unknown")).toThrow('"unknown"');
  });
});
