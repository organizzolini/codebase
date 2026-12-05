import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TreeAttachmentService } from "./tree-attachment.service";

describe(TreeAttachmentService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TreeAttachmentService);

    expect(instance).toBeInstanceOf(TreeAttachmentService);
  });
});
