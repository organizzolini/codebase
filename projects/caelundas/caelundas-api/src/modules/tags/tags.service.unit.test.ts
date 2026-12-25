import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags, TAGS_PROVIDERS } from "../../../testing/tags/tag-index";

import { TagsService } from "./tags.service";

import type { TagSpec } from "../../../testing/tags/tag-index";

const BODY: TagSpec = {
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
const SECRET: TagSpec = {
  flags: { isSortable: false },
  id: "secret",
  name: "Secret",
  rank: 3,
};
const LUNAR: TagSpec = {
  children: [
    { id: "lunar-advancing", key: "lunar-apsis_advancing", name: "Advancing" },
  ],
  id: "lunar-apsis",
  name: "Lunar Apsis",
  rank: 4,
  slug: "lunar-apsis",
};
const SOLAR: TagSpec = {
  children: [
    { id: "solar-advancing", key: "solar-apsis_advancing", name: "Advancing" },
  ],
  id: "solar-apsis",
  name: "Solar Apsis",
  rank: 5,
  slug: "solar-apsis",
};
const TWILIGHT: TagSpec = {
  children: [{ id: "civil", key: "twilight_civil", name: "Twilight" }],
  id: "twilight",
  name: "Twilight",
  rank: 6,
};

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagsService, {
      providers: TAGS_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("reads each field, its values in rank order, and the path to each", async () => {
    expect.hasAssertions();

    const { index } = await createTags([BODY, SECRET]);

    expect(index.roots).toStrictEqual(["body", "secret"]);
    expect(index.children.get("body")).toStrictEqual(["mars", "moon"]);
    expect(index.children.get("secret")).toStrictEqual([]);
    expect(index.paths.get("mars")).toStrictEqual({
      name: "Mars",
      names: ["Body", "Mars"],
      parentId: "body",
      path: "body_mars",
      rankPath: "00001:body_00001:mars",
      tagKey: "body_mars",
    });
    expect(index.idByKey.get("body_moon")).toBe("moon");
    expect(index.keyById.get("moon")).toBe("body_moon");
    expect(index.nodes.get("mars")).toMatchObject({
      section: "Planets",
      slug: "mars",
    });
  });

  it("counts no root as a field or a value, but names each field's section for it", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      { ...BODY, section: "Sky" },
      { ...SECRET, section: "Sky" },
    ]);

    expect(index.roots).toStrictEqual(["body", "secret"]);
    expect([...index.nodes.keys()]).not.toContain("root:Sky");
    expect([...index.paths.keys()]).not.toContain("root:Sky");
    expect(index.idByKey.has("root_sky")).toBe(false);
    expect([...instance.findBlocked(index, "sort")]).toStrictEqual(["secret"]);
    expect(
      instance.toFacets(index).map(({ section }) => section),
    ).toStrictEqual(["Sky", "Sky"]);
  });

  it("finds the tags an operation's flag keeps out", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([BODY, SECRET]);

    expect(instance.findBlocked(index, "sort")).toStrictEqual(
      new Set(["secret"]),
    );
  });

  it("assembles each field with its values, sections and event counts", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SECRET, BODY]);
    const facets = instance.toFacets(index, new Map([["mars", 3]]));

    expect(facets.map((facet) => [facet.id, facet.section])).toStrictEqual([
      ["body", "Body"],
      ["secret", "Root"],
    ]);
    expect(facets[0]?.values).toMatchObject([
      { count: 3, id: "body_mars", name: "Mars", section: "Planets" },
      { count: 0, id: "body_moon", name: "Moon", section: null },
    ]);
  });

  it("prefixes a repeated value name with its field, never counting fields", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      LUNAR,
      SOLAR,
      TWILIGHT,
    ]);
    const facets = instance.toFacets(index);

    expect(facets.map((facet) => facet.name)).toStrictEqual([
      "Lunar Apsis",
      "Solar Apsis",
      "Twilight",
    ]);
    expect(
      facets.flatMap((facet) => facet.values.map((value) => value.name)),
    ).toStrictEqual([
      "Lunar Apsis Advancing",
      "Solar Apsis Advancing",
      "Twilight",
    ]);
    expect(index.nodes.get("solar-advancing")?.label).toBe(
      "Solar Apsis Advancing",
    );
  });
});
