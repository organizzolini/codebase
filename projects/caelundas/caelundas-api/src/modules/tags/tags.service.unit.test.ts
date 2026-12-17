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
const ELEMENT: TagSpec = { id: "element", name: "Element", rank: 2 };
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
      "Sign / Aries",
      "Zodiac / Aries",
    ]);
    expect(index.primary.get("deep")).toMatchObject({
      branchId: "mid",
      depth: 2,
      path: "Root / Mid / Deep",
      rankPath: "00004:Root / 00000:Mid / 00000:Deep",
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

  it("names the tags and finds those an operation's flag keeps out", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, SECRET]);

    expect(instance.nameTags(index).get("secret")).toBe("Secret");
    expect(instance.findBlocked(index, "sort")).toStrictEqual(
      new Set(["secret"]),
    );
    expect(instance.findBlocked(index, "filter")).toStrictEqual(new Set());
  });

  it("assembles each root with its tags in rank order, counting events", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, ZODIAC]);
    const facets = instance.toFacets(
      instance.toFacetRows(index, new Map([["aries", 3]])),
    );

    expect(facets.map((facet) => facet.name)).toStrictEqual(["Sign", "Zodiac"]);
    expect(facets[0]?.values.map((value) => value.path)).toStrictEqual([
      "Aries",
      "Taurus",
    ]);
    expect(facets[0]?.values[0]).toMatchObject({
      alsoUnder: ["Zodiac"],
      count: 3,
      depth: 1,
    });
  });

  it("pairs a tag with an operation and the facets nested beneath it", async () => {
    expect.hasAssertions();

    const { service: instance } = await createTags([]);
    const element = instance.pair(
      { icon: null, id: "e", name: "Element", slug: "element" },
      "group",
    );
    const zodiac = instance.pair(
      { icon: null, id: "z", name: "Zodiac", slug: "zodiac" },
      "group",
      [element],
    );

    expect(zodiac.children).toStrictEqual([element]);
    expect(element.children).toStrictEqual([]);
    expect(zodiac.operation).toBe("group");
  });

  it("offers the roots an operation keeps, ranked, with the tags one step beneath", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SECRET, SIGN, DEEP]);
    const facets = instance.offer(instance.toFacetRows(index), "sort");

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual([
      "Sign",
      "Root",
    ]);
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Aries",
      "Taurus",
    ]);
    expect(facets[1]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Mid",
    ]);
    expect(facets[0]?.operation).toBe("sort");
  });

  it("nests Element inside Zodiac when both sit beside each other", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      {
        children: [{ id: "zodiac", name: "Zodiac", rank: 1 }, ELEMENT],
        id: "astro",
        name: "Astro",
        rank: 1,
      },
    ]);
    const [astro] = instance.offer(instance.toFacetRows(index), "group");

    expect(astro?.children.map((child) => child.tag.name)).toStrictEqual([
      "Zodiac",
    ]);
    expect(
      astro?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element"]);
  });

  it("lists a root without Zodiac as it is", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([
      { children: [ARIES], id: "element", name: "Element", rank: 1 },
    ]);
    const facets = instance.offer(instance.toFacetRows(index), "group");

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Element"]);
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
    const offered = instance.offer(rows, "filter");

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
    expect(offered[0]?.tag.id).toBe("sign");
    expect(offered[0]?.children[0]?.tag.id).toBe("sign_zodiac");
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
      { id: "planetary_synodic", label: "Synodic", name: "Synodic" },
      {
        id: "planetary_synodic_conjunction",
        label: "Synodic Conjunction",
        name: "Conjunction",
      },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "aspect_simple", label: "Simple", name: "Simple" },
      { id: "aspect_simple_major", label: "Major", name: "Major" },
      {
        id: "aspect_simple_major_conjunction",
        label: "Major Conjunction",
        name: "Conjunction",
      },
    ]);
  });

  it("labels a unique tag by its name even when it sits under two parents", async () => {
    expect.hasAssertions();

    const { index, service: instance } = await createTags([SIGN, ZODIAC]);
    const facets = instance.toFacets(instance.toFacetRows(index));

    expect(facets[0]?.values).toMatchObject([
      { id: "aries", label: "Aries", name: "Aries" },
      { id: "taurus", label: "Taurus", name: "Taurus" },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "aries", label: "Aries", name: "Aries" },
      { id: "taurus", label: "Taurus", name: "Taurus" },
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
      { id: "sign_transit", label: "Sign Transit", name: "Transit" },
      { id: "sign_transit_full", label: "Sign Full", name: "Full" },
    ]);
    expect(facets[1]?.values).toMatchObject([
      { id: "house_transit", label: "House Transit", name: "Transit" },
      { id: "house_transit_full", label: "House Full", name: "Full" },
    ]);
    expect(index.nodes.get("transit-root")).toMatchObject({
      label: "Transit",
      name: "Transit",
    });
  });
});
