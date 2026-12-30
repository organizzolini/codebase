import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributes,
  createAttributesService,
} from "../../../testing/attributes/attribute-index";

import { AttributesService } from "./attributes.service";

import type { AttributeSpec } from "../../../testing/attributes/attribute-index";

const BODY: AttributeSpec = {
  children: [
    { id: "moon", key: "body_moon", name: "Moon", rank: 2 },
    {
      id: "mars",
      key: "body_mars",
      name: "Mars",
      rank: 1,
      section: "Planets",
    },
  ],
  id: "body",
  name: "Body",
  rank: 1,
  section: "Body",
};
const SECRET: AttributeSpec = {
  flags: { isSortable: false },
  id: "secret",
  name: "Secret",
  rank: 3,
};
const LUNAR: AttributeSpec = {
  children: [
    {
      id: "lunar-advancing",
      key: "lunar-apsides_advancing",
      name: "Advancing",
    },
  ],
  id: "lunar-apsides",
  name: "Lunar Apsides",
  rank: 4,
  slug: "lunar-apsides",
};
const SOLAR: AttributeSpec = {
  children: [
    {
      id: "solar-advancing",
      key: "solar-apsides_advancing",
      name: "Advancing",
    },
  ],
  id: "solar-apsides",
  name: "Solar Apsides",
  rank: 5,
  slug: "solar-apsides",
};
const TWILIGHT: AttributeSpec = {
  children: [{ id: "civil", key: "twilight_civil", name: "Twilight" }],
  id: "twilight",
  name: "Twilight",
  rank: 6,
};

describe(AttributesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AttributesService, {
      providers: ATTRIBUTES_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("reads each field, its values in rank order, and the path to each", async () => {
    expect.hasAssertions();

    const { index } = await createAttributes([BODY, SECRET]);

    expect(index.roots).toStrictEqual(["body", "secret"]);
    expect(index.children.get("body")).toStrictEqual(["mars", "moon"]);
    expect(index.children.get("secret")).toStrictEqual([]);
    expect(index.paths.get("mars")).toStrictEqual({
      attributeKey: "body-mars",
      name: "Mars",
      names: ["Body", "Mars"],
      parentId: "body",
      path: "body_mars",
      rankPath: "00001:body_00001:mars",
    });
    expect(index.idByKey.get("body-moon")).toBe("moon");
    expect(index.keyById.get("moon")).toBe("body-moon");
    expect(index.nodes.get("mars")).toMatchObject({
      section: "Planets",
      slug: "mars",
    });
  });

  it("builds the index once a snapshot, shared by the reads in between", async () => {
    expect.hasAssertions();

    let builds = 0;
    let snapshot = "1";
    const service = await createAttributesService(
      async () => {
        await Promise.resolve();
        builds += 1;

        return [];
      },
      () => snapshot,
    );
    const [first, second] = await Promise.all([
      service.index(),
      service.index(),
    ]);

    expect(second).toBe(first);
    expect(builds).toBe(1);

    snapshot = "2";
    await service.index();

    expect(builds).toBe(2);
  });

  it("keeps no index whose build failed", async () => {
    expect.hasAssertions();

    let isDown = true;
    const service = await createAttributesService(async () => {
      await Promise.resolve();

      if (isDown) throw new Error("The database is down.");

      return [];
    });

    // Requests that arrive together share the build, and its error.
    const together = [service.index(), service.index()];

    await expect(together[0]).rejects.toThrow("The database is down.");
    await expect(together[1]).rejects.toThrow("The database is down.");

    isDown = false;

    await expect(service.index()).resolves.toMatchObject({ roots: [] });
  });

  it("counts no root as a field or a value, but names each field's section for it", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createAttributes([
      { ...BODY, section: "Sky" },
      { ...SECRET, section: "Sky" },
    ]);

    expect(index.roots).toStrictEqual(["body", "secret"]);
    expect([...index.nodes.keys()]).not.toContain("root:Sky");
    expect([...index.paths.keys()]).not.toContain("root:Sky");
    expect(index.idByKey.has("root-sky")).toBe(false);
    expect([...instance.findBlocked(index, "sort")]).toStrictEqual(["secret"]);
    expect(index.headings.map(({ key }) => key)).toStrictEqual(["root-sky"]);
    expect(index.nodes.get("body")).toMatchObject({
      heading: "root-sky",
      section: "Sky",
    });
  });

  it("names every key with hyphens, whatever the database joins it with", async () => {
    expect.hasAssertions();

    const { index } = await createAttributes([BODY, LUNAR]);

    expect(
      [...index.idByKey.keys()].filter((key) => key.includes("_")),
    ).toStrictEqual([]);
    expect(index.idByKey.get("lunar-apsides-advancing")).toBe(
      "lunar-advancing",
    );
    expect(index.nodes.get("lunar-advancing")?.key).toBe(
      "lunar-apsides-advancing",
    );
  });

  it("finds the attributes an operation's flag keeps out", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createAttributes([BODY, SECRET]);

    expect(instance.findBlocked(index, "sort")).toStrictEqual(
      new Set(["secret"]),
    );
  });

  it("answers the rows of the index, counting each value", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createAttributes([SECRET, BODY]);
    const rows = instance.toRows({ counts: new Map([["mars", 3]]), index });

    expect(rows.find(({ slug }) => slug === "body-mars")).toMatchObject({
      count: 3,
      section: "Planets",
    });
  });

  it("prefixes a repeated value name with its field, never counting fields", async () => {
    expect.hasAssertions();

    const { index } = await createAttributes([LUNAR, SOLAR, TWILIGHT]);

    expect(
      ["lunar-advancing", "solar-advancing", "civil", "twilight"].map(
        (id) => index.nodes.get(id)?.label,
      ),
    ).toStrictEqual([
      "Lunar Apsides Advancing",
      "Solar Apsides Advancing",
      "Twilight",
      "Twilight",
    ]);
  });

  it("keeps a body's own name, prefixing the other value that shares it", async () => {
    expect.hasAssertions();

    const { index } = await createAttributes([
      {
        ...BODY,
        children: [{ id: "earth", key: "body_earth", name: "Earth" }],
      },
      {
        children: [{ id: "clay", key: "element_earth", name: "Earth" }],
        id: "element",
        name: "Element",
        rank: 2,
      },
    ]);

    expect(
      ["earth", "clay"].map((id) => index.nodes.get(id)?.label),
    ).toStrictEqual(["Earth", "Element Earth"]);
  });
});
