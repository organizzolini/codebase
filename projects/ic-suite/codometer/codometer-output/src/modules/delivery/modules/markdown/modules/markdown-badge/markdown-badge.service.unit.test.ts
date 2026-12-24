import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "../../../../../render-format/render-format.service";

import { MarkdownBadgeService } from "./markdown-badge.service";

// One top-level block per file, so the badge renderers this module exposes
// are described together rather than as separate suites. `formatBytes`
// itself is tested in `render-format/render-format.service.unit.test.ts`, the service
// this one delegates to.
describe(MarkdownBadgeService, () => {
  let service: MarkdownBadgeService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MarkdownBadgeService, {
      providers: [RenderFormatService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MarkdownBadgeService, {
      providers: [RenderFormatService],
    });

    expect(instance).toBeInstanceOf(MarkdownBadgeService);
  });

  describe("buildTargetsGroup", () => {
    it("renders nothing when no target was measured", () => {
      expect(service.buildTargetsGroup([])).toBe("");
    });

    it("renders one badge per target, in the order they were measured", () => {
      const group = service.buildTargetsGroup([
        { bytes: 5324, compression: "gzip", name: "Compiled JavaScript" },
        { bytes: 800, compression: "brotli", name: "Client CSS" },
      ]);

      expect(group.startsWith("### Measured Targets")).toBe(true);
      expect(group.indexOf("Compiled_JavaScript_Size")).toBeLessThan(
        group.indexOf("Client_CSS_Size"),
      );
      expect(group).toContain("Client_CSS_Size-0.80_kB_brotli");
    });
  });
});
