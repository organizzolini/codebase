import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags, TAGS_PROVIDERS } from "../../../testing/tags/tag-index";

import { TagsService } from "./tags.service";

import type { TagSpec } from "../../../testing/tags/tag-index";

const ARIES: TagSpec = { id: "aries", name: "Aries", rank: 1 };
const TAURUS: TagSpec = { id: "taurus", name: "Taurus", rank: 2 };
const SIGN: TagSpec = {
  children: [TAURUS, ARIES],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const SECRET: TagSpec = {
  flags: { isSortable: false },
  id: "secret",
  name: "Secret",
  rank: 3,
};
const ZODIAC: TagSpec = {
  children: [ARIES, TAURUS],
  id: "zodiac",
  name: "Zodiac",
  rank: 2,
};
const DEEP: TagSpec = {
  children: [
    { children: [{ id: "deep", name: "Deep" }], id: "mid", name: "Mid" },
  ],
  id: "root",
  name: "Root",
  rank: 4,
};

describe(TagsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagsService, {
      providers: TAGS_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(TagsService);
  });

  it("reads each path, ancestor, child and root of the graph", async () => {
    expect.hasAssertions();

    const { index } = await createTags([SIGN, ZODIAC, DEEP]);

    expect(index.roots).toStrictEqual(["sign", "zodiac", "root"]);
    expect(index.ancestors.get("deep")).toStrictEqual(new Set(["mid", "root"]));
    expect(index.children.get("sign")).toStrictEqual(["taurus", "aries"]);
    expect(index.paths.get("aries")?.map(({ path }) => path)).toStrictEqual([
      "sign_aries",
      "zodiac_aries",
    ]);
    expect(index.primary.get("deep")).toMatchObject({
      depth: 2,
      names: ["Root", "Mid", "Deep"],
      path: "root_mid_deep",
      rankPath: "00004:root_00000:mid_00000:deep",
    });
    expect(index.nodes.get("sign")?.slug).toBe("sign");
  });

  it("closes a set of tags over their ancestors", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([DEEP]);

    expect(instance.closeIds(index, ["deep"])).toStrictEqual(
      new Set(["deep", "mid", "root"]),
    );
  });

  it("closes a tag the graph lacks over nothing", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([DEEP]);

    expect(instance.closeIds(index, ["nowhere"])).toStrictEqual(
      new Set(["nowhere"]),
    );
  });

  it("counts the events that carry each tag", async () => {
    expect.hasAssertions();

    const { service: instance } = await createTags([]);

    expect(
      instance.countEvents([
        { allTagIds: new Set(["a", "b"]) },
        { allTagIds: new Set(["a"]) },
      ]),
    ).toStrictEqual(
      new Map([
        ["a", 2],
        ["b", 1],
      ]),
    );
  });

  it("finds the tags an operation's flag keeps out", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, SECRET]);

    expect(instance.findBlocked(index, "sort")).toStrictEqual(
      new Set(["secret"]),
    );
  });

  it("leaves out a path whose tag the index no longer holds", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN]);
    const ariesId = index.idByKey.get("aries");
    const nodes = new Map([...index.nodes].filter(([id]) => id !== ariesId));
    const rows = instance.toFacetRows({ ...index, nodes });

    expect(rows.map((row) => row.slug)).not.toContain("aries");
    expect(rows.length).toBeGreaterThan(0);
  });

  it("assembles each root with its tags in rank order, counting events", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, ZODIAC]);
    const facets = instance.toFacets(
      instance.toFacetRows(index, new Map([["aries", 3]])),
    );

    expect(facets.map((facet) => facet.name)).toStrictEqual(["Sign", "Zodiac"]);
    expect(facets[0]?.values.map((value) => value.path)).toStrictEqual([
      "aries",
      "taurus",
    ]);
    expect(facets[0]?.values[0]).toMatchObject({
      count: 3,
      depth: 1,
      parents: ["Zodiac"],
    });
  });

  it("indexes tags by key and emits keys as facet ids while keeping uuids inside", async () => {
    expect.hasAssertions();

    const signId = "0199b1a0-0000-7000-8000-000000000010";
    const zodiacId = "0199b1a0-0000-7000-8000-000000000011";
    const ariesId = "0199b1a0-0000-7000-8000-000000000012";
    const { index, service: instance } = await createTags([
      {
        children: [
          {
            children: [
              { id: ariesId, key: "sign_zodiac_aries", name: "Aries" },
            ],
            id: zodiacId,
            key: "sign_zodiac",
            name: "Zodiac",
          },
        ],
        id: signId,
        key: "sign",
        name: "Sign",
      },
    ]);
    const rows = instance.toFacetRows(index, new Map([[ariesId, 2]]));
    const facets = instance.toFacets(rows);

    expect(index.idByKey.get("sign")).toBe(signId);
    expect(index.idByKey.get("sign_zodiac_aries")).toBe(ariesId);
    expect(index.keyById.get(signId)).toBe("sign");
    expect(index.keyById.get(ariesId)).toBe("sign_zodiac_aries");
    expect(facets[0]?.id).toBe("sign");
    expect(facets[0]?.values.map(({ count, id }) => [id, count])).toStrictEqual(
      [
        ["sign_zodiac", 0],
        ["sign_zodiac_aries", 2],
      ],
    );
  });

  it("names same-named tags apart in both index nodes and facets", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      {
        children: [
          { id: "daily-solar-rise", key: "daily_solar_rise", name: "Rise" },
        ],
        id: "daily-solar",
        key: "daily_solar",
        name: "Solar",
      },
      {
        children: [
          { id: "daily-lunar-rise", key: "daily_lunar_rise", name: "Rise" },
        ],
        id: "daily-lunar",
        key: "daily_lunar",
        name: "Lunar",
      },
    ]);
    const facets = instance.toFacets(instance.toFacetRows(index));

    expect(index.nodes.get("daily-solar-rise")?.label).toBe("Solar Rise");
    expect(index.nodes.get("daily-lunar-rise")?.label).toBe("Lunar Rise");
    expect(facets.find(({ id }) => id === "daily_solar")?.values[0]?.name).toBe(
      "Solar Rise",
    );
    expect(facets.find(({ id }) => id === "daily_lunar")?.values[0]?.name).toBe(
      "Lunar Rise",
    );
  });

  it("labels same-named tags apart using each tag's primary-path parent", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      {
        children: [
          {
            children: [
              {
                id: "0199b1a0-0000-7000-8000-000000000021",
                key: "planetary_synodic_conjunction",
                name: "Conjunction",
              },
            ],
            id: "0199b1a0-0000-7000-8000-000000000020",
            key: "planetary_synodic",
            name: "Synodic",
          },
        ],
        id: "0199b1a0-0000-7000-8000-000000000019",
        key: "planetary",
        name: "Planetary",
        rank: 1,
      },
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    id: "0199b1a0-0000-7000-8000-000000000025",
                    key: "aspect_simple_major_conjunction",
                    name: "Conjunction",
                  },
                ],
                id: "0199b1a0-0000-7000-8000-000000000024",
                key: "aspect_simple_major",
                name: "Major",
              },
            ],
            id: "0199b1a0-0000-7000-8000-000000000023",
            key: "aspect_simple",
            name: "Simple",
          },
        ],
        id: "0199b1a0-0000-7000-8000-000000000022",
        key: "aspect",
        name: "Aspect",
        rank: 2,
      },
    ]);
    const facets = instance.toFacets(instance.toFacetRows(index));

    expect(facets[0]?.values).toMatchObject([
      { id: "planetary_synodic", name: "Synodic" },
      { id: "planetary_synodic_conjunction", name: "Synodic Conjunction" },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "aspect_simple", name: "Simple" },
      { id: "aspect_simple_major", name: "Major" },
      { id: "aspect_simple_major_conjunction", name: "Major Conjunction" },
    ]);
  });

  it("names a unique tag by its own name even when it sits under two parents", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, ZODIAC]);
    const facets = instance.toFacets(instance.toFacetRows(index));

    expect(facets[0]?.values).toMatchObject([
      { id: "aries", name: "Aries" },
      { id: "taurus", name: "Taurus" },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "aries", name: "Aries" },
      { id: "taurus", name: "Taurus" },
    ]);
  });

  it("walks further up primary paths when same-named tags share their immediate parent", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      {
        children: [
          {
            children: [
              { id: "sign-full", key: "sign_transit_full", name: "Full" },
            ],
            id: "sign-transit",
            key: "sign_transit",
            name: "Transit",
          },
        ],
        id: "sign-root",
        key: "sign",
        name: "Sign",
        rank: 1,
      },
      {
        children: [
          {
            children: [
              { id: "house-full", key: "house_transit_full", name: "Full" },
            ],
            id: "house-transit",
            key: "house_transit",
            name: "Transit",
          },
        ],
        id: "house-root",
        key: "house",
        name: "House",
        rank: 2,
      },
      {
        children: [{ id: "transit-child", key: "transit_span", name: "Span" }],
        id: "transit-root",
        key: "transit",
        name: "Transit",
        rank: 3,
      },
    ]);
    const facets = instance.toFacets(instance.toFacetRows(index));

    expect(facets[0]?.values).toMatchObject([
      { id: "sign_transit", name: "Sign Transit" },
      { id: "sign_transit_full", name: "Sign Full" },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "house_transit", name: "House Transit" },
      { id: "house_transit_full", name: "House Full" },
    ]);
    expect(index.nodes.get("transit-root")).toMatchObject({
      label: "Transit",
      name: "Transit",
    });
  });
});
