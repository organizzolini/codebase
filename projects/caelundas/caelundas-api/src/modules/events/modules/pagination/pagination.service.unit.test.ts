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
      expect(service.place(5, { page: 2, size: 2 })).toStrictEqual({
        info: { count: 3, page: 2, size: 2 },
        offset: 2,
      });
    });

    it("reads a page past the last as the last, and no rows as one page", () => {
      expect(service.place(3, { page: 9, size: 2 }).offset).toBe(2);
      expect(service.place(0, { page: 4, size: 2 })).toStrictEqual({
        info: { count: 1, page: 1, size: 2 },
        offset: 0,
      });
    });
  });

  describe("sanitize", () => {
    it("defaults to the first page of a hundred", () => {
      expect(service.sanitize(null, 1000)).toStrictEqual({
        page: 1,
        size: 100,
      });
      expect(service.sanitize(undefined, 1000)).toStrictEqual({
        page: 1,
        size: 100,
      });
    });

    it("keeps a page in range", () => {
      expect(service.sanitize({ page: 3, size: 1000 }, 1000)).toStrictEqual({
        page: 3,
        size: 1000,
      });
    });

    it("defaults whichever of the page and size is missing", () => {
      expect(service.sanitize({ page: 2 }, 1000)).toStrictEqual({
        page: 2,
        size: 100,
      });
      expect(service.sanitize({ size: 5 }, 1000)).toStrictEqual({
        page: 1,
        size: 5,
      });
    });

    it.each([
      { page: 0, size: 10 },
      { page: 1, size: 0 },
      { page: 1, size: 1001 },
      { page: 1.5, size: 10 },
    ])("rejects %j", (page) => {
      expect(() => service.sanitize(page, 1000)).toThrow("A page starts at 1");
    });
  });
});
