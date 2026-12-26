import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LatinLibraryCrawlService } from "./latin-library-crawl.service";

describe(LatinLibraryCrawlService, () => {
  const HOST = "https://www.thelatinlibrary.com/";
  const crawlService = new LatinLibraryCrawlService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LatinLibraryCrawlService);

    expect(instance).toBeInstanceOf(LatinLibraryCrawlService);
  });

  it.each([
    ["index.html", true],
    ["mailto:hello@example.com", true],
    ["chapter.pdf", true],
    ["vergil/aeneid.html", false],
    ["vergil/aeneid", false],
  ] as const)("should determine skip state for %s", (href, expectedValue) => {
    expect(crawlService.shouldSkipLink(href)).toBe(expectedValue);
  });

  it.each([
    ["", "index.html"],
    ["vergil/", "vergil/index.html"],
    ["vergil/aeneid", "vergil/aeneid.html"],
    ["/vergil.html", "vergil.html"],
  ])("stores %j at %s", (href, expected) => {
    expect(crawlService.getRelativePath(`${HOST}${href}`, HOST)).toBe(expected);
  });
});
