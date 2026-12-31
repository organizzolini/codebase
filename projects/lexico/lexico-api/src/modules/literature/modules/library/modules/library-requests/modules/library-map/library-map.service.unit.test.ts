import { beforeAll, describe, expect, it } from "vitest";

import {
  QuerySqlBinder,
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../../../../../queries/modules/query-errors/query-errors.service";
import { LIBRARY_ATTRIBUTES } from "../../../library-attributes/library-attributes.constants";

import { LibraryMapService } from "./library-map.service";

import type { QuerySqlOperator } from "@codebase/persistence";

const PROVIDERS = [
  QueryErrorsService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
];

describe(LibraryMapService, () => {
  let service: LibraryMapService;
  let querySqlFilteringService: QuerySqlFilteringService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(LibraryMapService, {
      providers: PROVIDERS,
    });
    service = instance;
    querySqlFilteringService = module.get(QuerySqlFilteringService);
  });

  /** A condition's SQL, and the values it binds. */
  async function compile(
    field: string,
    operator: QuerySqlOperator,
    ...values: string[]
  ): Promise<{ parameters: readonly unknown[]; sql: string }> {
    const binder = new QuerySqlBinder();
    const sql = await querySqlFilteringService.compileFilter(
      { condition: { field, operator, values } },
      service.map,
      binder,
    );

    return { parameters: binder.parameters, sql };
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryMapService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibraryMapService);
  });

  it("stores every attribute of the catalog, and no other", () => {
    for (const { slug } of LIBRARY_ATTRIBUTES) {
      expect(service.map.read(slug)).toBeDefined();
    }

    expect(service.map.read("lemma")).toBeUndefined();
    expect(service.termsOf("lemma")).toStrictEqual([]);
  });

  it("gives each entity the properties the catalog lists, and no other", () => {
    for (const { properties, slug } of LIBRARY_ATTRIBUTES) {
      const entity = service.map.entityOf?.(slug);

      expect(entity === undefined).toBe(!properties);
      expect(entity?.read("title")).toBeUndefined();

      for (const property of properties ?? []) {
        expect(entity?.read(property)).toBeDefined();
        expect(entity?.termsOf(property)).toHaveLength(
          property === "author-years" ? 2 : 1,
        );
      }
    }
  });

  it("binds what the reader wrote, and never writes it", async () => {
    expect.hasAssertions();

    const text = "x') or true --";
    const conditions = await Promise.all([
      compile("about-any-field", "contains", ` ${text} `),
      compile("title", "starts-with", text),
      compile("author-full-name", "contains", text),
      compile("province", "is", text),
    ]);

    for (const { parameters, sql } of conditions) {
      expect(parameters).toStrictEqual([text]);
      expect(sql).not.toContain("or true");
    }
  });

  it("refuses exceptions to any years", async () => {
    expect.hasAssertions();

    await expect(compile("inscription-years", "any", "17")).rejects.toThrow(
      "any of inscription-years takes no exceptions.",
    );
  });
});
