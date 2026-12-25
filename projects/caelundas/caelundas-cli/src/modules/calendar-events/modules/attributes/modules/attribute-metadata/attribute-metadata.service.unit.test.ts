import { iconNames } from "lucide-react/dynamic";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { attributeSlugPath } from "../../attributes.utilities";

import { AttributeMetadataService } from "./attribute-metadata.service";

const subject = new AttributeMetadataService(new EphemerisConstantsService());
const paths = subject.knownAttributePaths();

describe(AttributeMetadataService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributeMetadataService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(AttributeMetadataService);
  });

  it("declares exactly the fields and values of the snapshot, in rank order", async () => {
    const table = subject.taxonomy.map(
      ({ name, section, values }) =>
        `${section} / ${name}: ${values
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

  it("is two levels deep, and every field has values", () => {
    expect(paths.filter((path) => path.length > 2)).toStrictEqual([]);
    expect(
      subject.taxonomy.filter(({ values }) => values.length === 0),
    ).toStrictEqual([]);
  });

  it("keys every attribute apart", () => {
    const keys = paths.map((path) =>
      attributeSlugPath(path as readonly string[]),
    );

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
      "Aspect Rank",
      "Body Class",
      "Body Type",
      "Compound Size",
      "Duration",
      "Eclipse Type",
      "Event Type",
      "Sign Portion",
      "Synodic Phase",
      "Synodic Stage",
      "Year Division",
      "Year Event",
    ].filter(
      (field) =>
        icons.filter((icon) => icon === subject.attributeFields([field]).icon)
          .length > 1,
    );

    expect(shared).toStrictEqual([]);
  });

  it("offers a field in every menu, and only Event Type by default, but Duration as no column", () => {
    for (const { name } of subject.taxonomy) {
      expect(subject.attributeFields([name])).toMatchObject({
        isDefaultGroup: name === "Event Type",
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
      rank: 5,
      section: "Planets",
    });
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

  it("gives an unknown raw tag no icon or note, and no sorting", () => {
    expect(subject.attributeFields(["unknown"])).toStrictEqual({
      icon: null,
      isDefaultGroup: true,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: false,
      note: null,
      rank: 0,
      section: null,
    });
  });
});
