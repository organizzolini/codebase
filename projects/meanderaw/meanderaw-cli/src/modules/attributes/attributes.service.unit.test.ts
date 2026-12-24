import { DiscoveryService } from "@nestjs/core";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTE_KEYS,
  AttributeRegistryError,
  BOOLEAN_ATTRIBUTE_KEY_SET,
  BOOLEAN_ATTRIBUTE_KEYS,
  NUMERIC_ATTRIBUTE_KEYS,
} from "./attributes.constants";
import { AttributesService } from "./attributes.service";
import { AttributeContextService } from "./modules/attribute-context/attribute-context.service";
import { AttributeExpressionsService } from "./modules/attribute-expressions/attribute-expressions.service";
import { CombinedAttributesService } from "./modules/attribute-expressions/modules/combined-attributes/combined-attributes.service";
import { TileCrossingComponentDeltaCountAttributeService } from "./modules/path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { ModuleMetadata } from "@nestjs/common";
import type { TestingModule } from "@nestjs/testing";

/** The keys no evaluator may claim, since a tree defines them. */
const COMBINED_KEYS: ReadonlySet<string> = new Set(
  new CombinedAttributesService()
    .definitions()
    .map(({ metadata }) => metadata.key),
);

/** A provider as `DiscoveryService.getProviders` hands it back: only its instance is read. */
interface Provider {
  readonly instance: unknown;
}

/** The key a stand-in claims. */
function claimedKey({ instance }: Provider): string {
  return (instance as { metadata: { key: string } }).metadata.key;
}

/** The collaborators a registry is compiled with: a discovery that returns whatever `getProviders` returns at the time, and a stubbed tile-crossing scorer. */
function collaborators(
  getProviders: () => readonly Provider[],
): NonNullable<ModuleMetadata["providers"]> {
  return [
    AttributeContextService,
    AttributeExpressionsService,
    CombinedAttributesService,
    { provide: DiscoveryService, useValue: { getProviders } },
    {
      provide: TileCrossingComponentDeltaCountAttributeService,
      useValue: {
        compute: (context: { readonly columns: number }): number =>
          context.columns * 10,
      },
    },
  ];
}

/** A well-formed stand-in for every measured key: `false` under each boolean key and the key's index under each numeric one. */
function completeRegistry(): Provider[] {
  return ATTRIBUTE_KEYS.flatMap((key, index) => {
    if (COMBINED_KEYS.has(key)) return [];

    return isBooleanKey(key)
      ? [fake(key, "boolean", false)]
      : [fake(key, "number", index)];
  });
}

/** A stand-in evaluator for `key`, claiming `valueType` and yielding `value`. */
function fake(key: string, valueType: string, value: unknown): Provider {
  return {
    instance: {
      compute: (): unknown => value,
      metadata: {
        category: "submatrix",
        description: `Stands in for ${key}.`,
        key,
        name: key,
        submatrix: { columns: 1, rows: 1 },
        valueType,
      },
    },
  };
}

/** Whether `key` is one of the boolean keys, compared as a plain string. */
function isBooleanKey(key: string): boolean {
  return BOOLEAN_ATTRIBUTE_KEY_SET.has(key);
}

/** What the service is built with: the real code and matrix modules, and stand-ins for every evaluator that `getProviders` lists. */
function moduleOptions(
  getProviders: () => readonly Provider[],
): TestingModuleOptions {
  return {
    imports: [CodeModule, MatrixModule],
    providers: [...collaborators(getProviders)],
  };
}

describe(AttributesService, () => {
  let service: AttributesService;
  let contextService: AttributeContextService;
  let providers: Provider[];
  let getProviders: () => readonly Provider[];

  /** A compiled, uninitialized module over whatever `providers` holds at the time. */
  async function compiled(): Promise<TestingModule> {
    const { module } = await buildTestingModule(
      AttributesService,
      moduleOptions(getProviders),
    );

    return module;
  }

  /** A fresh service over whatever `providers` holds at the time. */
  async function registry(): Promise<AttributesService> {
    const module = await compiled();

    return module.resolve(AttributesService);
  }

  beforeAll(async () => {
    const complete = completeRegistry();
    const built = await buildTestingModule(
      AttributesService,
      moduleOptions(() => complete),
    );

    contextService = built.module.get(AttributeContextService);
    service = built.instance;
  });

  beforeEach(() => {
    providers = completeRegistry();
    getProviders = vi.fn<() => readonly Provider[]>(() => providers);
  });

  it("resolves with its dependencies", async () => {
    const complete = completeRegistry();
    const { instance } = await buildTestingModule(
      AttributesService,
      moduleOptions(() => complete),
    );

    expect(instance).toBeInstanceOf(AttributesService);
  });

  it("lists metadata in key-list order whatever order discovery returns", async () => {
    providers.reverse();
    const fresh = await registry();

    expect(fresh.metadata().map((metadata) => metadata.key)).toStrictEqual([
      ...ATTRIBUTE_KEYS,
    ]);
  });

  it("registers every member of a discovered evaluator group as its own evaluator", async () => {
    const grouped = new Set(["aSoutheastLatinCount", "aSouthwestLatinCount"]);
    const members = providers
      .filter((provider) => grouped.has(claimedKey(provider)))
      .map(({ instance }) => instance);
    providers = [
      ...providers.filter((provider) => !grouped.has(claimedKey(provider))),
      { instance: { evaluators: members } },
    ];
    const fresh = await registry();

    expect(fresh.metadata().map((metadata) => metadata.key)).toStrictEqual([
      ...ATTRIBUTE_KEYS,
    ]);
    expect(fresh.compute("02x01y2c").aSouthwestLatinCount).toBe(
      ATTRIBUTE_KEYS.indexOf("aSouthwestLatinCount"),
    );
  });

  it("throws when a group and a lone evaluator claim the same key", async () => {
    const member = providers.find(
      (provider) => claimedKey(provider) === "aSoutheastLatinCount",
    );
    providers.push({ instance: { evaluators: [member?.instance] } });
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(/aSoutheastLatinCount/u);
  });

  it("skips discovered providers that are not shaped like evaluators", async () => {
    providers.push(
      { instance: undefined },
      { instance: null },
      { instance: 7 },
      { instance: { compute: (): number => 1 } },
      { instance: { compute: 1, metadata: { key: "dotCount" } } },
      { instance: { compute: (): number => 1, metadata: "dotCount" } },
      { instance: { compute: (): number => 1, metadata: { key: 3 } } },
      { instance: { evaluators: "dotCount" } },
      {
        instance: { evaluators: [7, null, { metadata: { key: "dotCount" } }] },
      },
    );
    const fresh = await registry();

    expect(fresh.metadata()).toHaveLength(ATTRIBUTE_KEYS.length);
  });

  it("fills a record from one context, each key holding its evaluator's value", () => {
    const create = vi.spyOn(contextService, "create");

    const attributes = service.compute("02x01y2c");

    expect(create).toHaveBeenCalledTimes(1);
    expect(Object.keys(attributes)).toHaveLength(ATTRIBUTE_KEYS.length);
    expect(attributes.dotCount).toBe(ATTRIBUTE_KEYS.indexOf("dotCount"));
    expect(attributes.isDots).toBe(false);
  });

  it("discovers the evaluators once, however many records it fills", async () => {
    const fresh = await registry();

    fresh.compute("02x01y2c");
    fresh.compute("02x01y3c");
    fresh.metadata();

    expect(getProviders).toHaveBeenCalledTimes(1);
  });

  it("discovers and checks the evaluators when the application boots, before any Code is measured", async () => {
    const module = await compiled();

    await module.init();

    expect(getProviders).toHaveBeenCalledTimes(1);

    module.get(AttributesService).compute("02x01y2c");

    expect(getProviders).toHaveBeenCalledTimes(1);
  });

  it("refuses to boot when a key in the key list has no evaluator", async () => {
    providers = providers.filter(
      (provider) => claimedKey(provider) !== "dotCount",
    );
    const module = await compiled();

    await expect(module.init()).rejects.toThrow(/dotCount/u);
  });

  it("throws when a key in the key list has no evaluator", async () => {
    providers = providers.filter(
      (provider) => claimedKey(provider) !== "dotCount",
    );
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(AttributeRegistryError);
    expect(() => fresh.compute("02x01y2c")).toThrow(/dotCount/u);
  });

  it("throws when an evaluator's key is not in the key list", async () => {
    providers.push(fake("notAAttribute", "number", 0));
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(/notAAttribute/u);
  });

  it("throws when two evaluators claim the same key", async () => {
    providers.push(fake("dotCount", "number", 0));
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(/dotCount/u);
  });

  it("throws when an evaluator claims an attribute a tree defines", async () => {
    providers.push(fake("isDots", "boolean", true));
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(/isDots/u);
  });

  it("throws when an evaluator's declared value type disagrees with its key's list", async () => {
    providers = providers.map((provider) =>
      claimedKey(provider) === "endsOnBorderRules"
        ? fake("endsOnBorderRules", "number", 0)
        : provider,
    );
    const fresh = await registry();

    expect(() => fresh.metadata()).toThrow(/endsOnBorderRules/u);
  });

  it("throws when an evaluator computes a value of the wrong type", async () => {
    providers = providers.map((provider) =>
      claimedKey(provider) === "endsOnBorderRules"
        ? fake("endsOnBorderRules", "boolean", 3)
        : provider,
    );
    const fresh = await registry();

    expect(fresh.metadata()).toHaveLength(ATTRIBUTE_KEYS.length);
    expect(() => fresh.compute("02x01y2c")).toThrow(AttributeRegistryError);
    expect(() => fresh.compute("02x01y2c")).toThrow(/endsOnBorderRules/u);
  });

  it("scores the tile-crossing component delta on the Code as filed, not its unit", () => {
    expect(service.tileCrossingComponentDeltaCount("04x01y3c3c")).toBe(40);
    expect(service.tileCrossingComponentDeltaCount("02x01y3c")).toBe(20);
  });

  it("calls a Code reducible only when its unit is narrower than the Code", () => {
    expect(service.isReducible("04x01y3c3c")).toBe(true);
    expect(service.isReducible("02x01y00")).toBe(true);
    expect(service.isReducible("02x01y3c")).toBe(false);
    expect(
      service.isReducible({ columns: 2, digits: "3c", repeats: 3, rows: 1 }),
    ).toBe(false);
  });

  it("catalogs one row per evaluator in key-list order, then isReducible, marking the pattern attributes", () => {
    const catalog = service.characteristicRows();

    expect(catalog.map(({ key }) => key)).toStrictEqual([
      ...ATTRIBUTE_KEYS,
      "isReducible",
    ]);
    expect(
      catalog.filter(({ isPattern }) => isPattern).map(({ key }) => key),
    ).toStrictEqual(
      service
        .metadata()
        .flatMap(({ field, key }) => (field === "pattern" ? [key] : [])),
    );
    expect(catalog.filter(({ isPattern }) => isPattern)).toHaveLength(18);
    expect(
      catalog.find(({ key }) => key === "endsOnBorderRules"),
    ).toMatchObject({
      category: "submatrix",
      documentationUrl: null,
      formula: null,
      valueType: "boolean",
    });
    expect(catalog.find(({ key }) => key === "isReducible")).toMatchObject({
      isPattern: false,
      valueType: "boolean",
    });
  });

  it("refuses to store a negative number, which the bridge's above-0 cutoff would silently drop", async () => {
    providers = providers.map((provider) =>
      claimedKey(provider) === "dotCount"
        ? fake("dotCount", "number", -1)
        : provider,
    );
    const fresh = await registry();
    const attributes = fresh.compute("02x01y2c");

    expect(() => fresh.stored(attributes, false)).toThrow(
      AttributeRegistryError,
    );
    expect(() => fresh.stored(attributes, false)).toThrow(/dotCount/u);
  });

  it("refuses to store a NaN number, which fails both comparisons against 0", async () => {
    providers = providers.map((provider) =>
      claimedKey(provider) === "dotCount"
        ? fake("dotCount", "number", Number.NaN)
        : provider,
    );
    const fresh = await registry();

    expect(() => fresh.stored(fresh.compute("02x01y2c"), false)).toThrow(
      /dotCount/u,
    );
  });

  it("stores every number above 0 in key-list order, and no zero or false one", () => {
    const attributes = service.compute("02x01y2c");

    const stored = service.stored(attributes, false);

    expect(NUMERIC_ATTRIBUTE_KEYS[0]).toBe("aNortheastHalfLatinCount");
    expect(attributes.aNortheastHalfLatinCount).toBe(0);
    expect(
      Object.keys(stored).filter((key) => !BOOLEAN_ATTRIBUTE_KEY_SET.has(key)),
    ).toStrictEqual(NUMERIC_ATTRIBUTE_KEYS.slice(1));
    expect(stored.dotCount).toBe(attributes.dotCount);
    expect(stored.aSoutheastLatinCount).toBe(attributes.aSoutheastLatinCount);
  });

  it("stores only the boolean keys that hold, and isReducible only when the Code is reducible", () => {
    const attributes = service.compute("02x01y2c");

    const irreducible = service.stored(attributes, false);
    const reducible = service.stored(attributes, true);

    expect(
      BOOLEAN_ATTRIBUTE_KEYS.filter((key) => key in irreducible),
    ).toStrictEqual(BOOLEAN_ATTRIBUTE_KEYS.filter((key) => attributes[key]));
    expect(irreducible).not.toHaveProperty("isReducible");
    expect(reducible.isReducible).toBe(true);
  });

  it("stores true under every boolean key that holds, after every number, then isReducible last", async () => {
    providers = providers.map((provider) =>
      claimedKey(provider) === "endsOnBorderRules"
        ? fake("endsOnBorderRules", "boolean", true)
        : provider,
    );
    const fresh = await registry();
    const attributes = fresh.compute("02x01y2c");

    const stored = fresh.stored(attributes, true);

    expect(Object.keys(stored).at(-1)).toBe("isReducible");
    expect(stored.endsOnBorderRules).toBe(true);
  });
});
