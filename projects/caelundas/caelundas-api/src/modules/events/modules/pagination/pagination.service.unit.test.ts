import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PaginationService } from "./pagination.service";

describe(PaginationService, () => {
  let service: PaginationService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PaginationService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PaginationService);

    expect(instance).toBeInstanceOf(PaginationService);
  });

  describe("place", () => {
    it("places a page within the whole list, with its pages", () => {
      expect(service.place(5, { limit: 2, page: 2 })).toStrictEqual({
        info: { count: 3, limit: 2, page: 2 },
        offset: 2,
      });
    });

    it("reads a page past the last as the last, and no rows as one page", () => {
      expect(service.place(3, { limit: 2, page: 9 }).offset).toBe(2);
      expect(service.place(0, { limit: 2, page: 4 })).toStrictEqual({
        info: { count: 1, limit: 2, page: 1 },
        offset: 0,
      });
    });
  });

  describe("sanitize", () => {
    it("defaults to the first page of a hundred", () => {
      expect(service.sanitize(null)).toStrictEqual({ limit: 100, page: 1 });
      expect(service.sanitize(undefined)).toStrictEqual({
        limit: 100,
        page: 1,
      });
    });

    it("keeps a page in range", () => {
      expect(service.sanitize({ limit: 1000, page: 3 })).toStrictEqual({
        limit: 1000,
        page: 3,
      });
    });

    it("defaults whichever of the page and limit is missing", () => {
      expect(service.sanitize({ page: 2 })).toStrictEqual({
        limit: 100,
        page: 2,
      });
      expect(service.sanitize({ limit: 5 })).toStrictEqual({
        limit: 5,
        page: 1,
      });
    });

    it.each([
      { limit: 10, page: 0 },
      { limit: 0, page: 1 },
      { limit: 1001, page: 1 },
      { limit: 10, page: 1.5 },
    ])("rejects %j", (page) => {
      expect(() => service.sanitize(page)).toThrow("A page starts at 1");
    });
  });
});
