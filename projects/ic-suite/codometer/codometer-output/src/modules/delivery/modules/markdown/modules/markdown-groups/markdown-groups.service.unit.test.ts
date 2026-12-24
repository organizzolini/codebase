import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "../../../../../render-format/render-format.service";
import { MarkdownBadgeService } from "../markdown-badge/markdown-badge.service";

import { MarkdownGroupsService } from "./markdown-groups.service";

describe(MarkdownGroupsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MarkdownGroupsService, {
      providers: [MarkdownBadgeService, RenderFormatService],
    });

    expect(instance).toBeInstanceOf(MarkdownGroupsService);
  });
});
