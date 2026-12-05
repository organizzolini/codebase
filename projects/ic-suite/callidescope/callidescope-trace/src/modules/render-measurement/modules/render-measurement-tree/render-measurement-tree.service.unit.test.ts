import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TreeAttachmentModule } from "./modules/tree-attachment/tree-attachment.module";
import { RenderMeasurementTreeService } from "./render-measurement-tree.service";

describe(RenderMeasurementTreeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderMeasurementTreeService,
      {
        imports: [TreeAttachmentModule],
      },
    );

    expect(instance).toBeInstanceOf(RenderMeasurementTreeService);
  });
});
