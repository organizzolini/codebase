import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModelRepliesService } from "./model-replies.service";

describe(ModelRepliesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModelRepliesService);

    expect(instance).toBeInstanceOf(ModelRepliesService);
  });
});
