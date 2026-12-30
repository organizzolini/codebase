import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "./query-errors.service";

describe(QueryErrorsService, () => {
  const service = new QueryErrorsService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryErrorsService);

    expect(instance).toBeInstanceOf(QueryErrorsService);
  });

  it("blames the query for bad input", () => {
    expect(service.badInput("misused")).toMatchObject({
      extensions: { code: "BAD_USER_INPUT" },
      message: "misused",
    });
  });

  it("names what is not found", () => {
    expect(service.notFound("sort", "shade")).toMatchObject({
      extensions: { code: "NOT_FOUND" },
      message: "No sort is named shade.",
    });
  });

  it.each(["cuisine", "other"])("blames a misuse of the known %s", (slug) => {
    expect(
      service.refusalOf(slug, "misused", {
        attributes: [{ slug: "cuisine" }],
        missing: service.notFound("sort", slug),
      }),
    ).toMatchObject({
      extensions: { code: "BAD_USER_INPUT" },
      message: "misused",
    });
  });

  it("keeps what is missing for a slug the attributes lack", () => {
    const missing = service.notFound("sort", "gender");

    expect(
      service.refusalOf("gender", "misused", {
        attributes: [{ slug: "cuisine" }],
        missing,
      }),
    ).toBe(missing);
  });
});
