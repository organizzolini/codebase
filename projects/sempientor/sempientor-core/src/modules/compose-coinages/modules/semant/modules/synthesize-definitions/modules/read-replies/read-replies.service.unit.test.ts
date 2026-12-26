import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReadRepliesService } from "./read-replies.service";

describe(ReadRepliesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReadRepliesService);

    expect(instance).toBeInstanceOf(ReadRepliesService);
  });
});
