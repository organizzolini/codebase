import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ApiBootstrapService } from "./api-bootstrap.service";

describe(ApiBootstrapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ApiBootstrapService);

    expect(instance).toBeInstanceOf(ApiBootstrapService);
  });

  it("allows every origin when the wildcard is listed", () => {
    expect.hasAssertions();

    expect(new ApiBootstrapService().getCorsOptions(["*"])).toStrictEqual({
      origin: "*",
    });
  });

  it("allows only the listed origins otherwise", () => {
    expect.hasAssertions();

    expect(
      new ApiBootstrapService().getCorsOptions(["https://app.example.com"]),
    ).toStrictEqual({ origin: ["https://app.example.com"] });
  });

  it("keeps the preflight age it is given", () => {
    expect.hasAssertions();

    expect(
      new ApiBootstrapService().getCorsOptions([], { maxAge: 600 }),
    ).toStrictEqual({
      maxAge: 600,
      origin: [],
    });
  });

  it("allows no origin when none are listed", () => {
    expect.hasAssertions();

    expect(new ApiBootstrapService().getCorsOptions([])).toStrictEqual({
      origin: [],
    });
  });
});
