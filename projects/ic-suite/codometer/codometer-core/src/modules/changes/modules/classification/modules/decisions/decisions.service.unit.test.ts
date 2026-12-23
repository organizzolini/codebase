import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ContentsService } from "../contents/contents.service";
import { LinesService } from "../lines/lines.service";
import { OwnershipService } from "../ownership/ownership.service";

import { DecisionsService } from "./decisions.service";

import type { TreeItem } from "../../../items/items.types";

const MOCKS = {
  mocks: [ContentsService],
  providers: [LinesService, OwnershipService],
};

const item: TreeItem = {
  extent: { kind: "file", path: "a.ts" },
  name: "a",
  path: "a.ts",
  project: "codebase",
  span: undefined,
  type: "thing",
};

describe(DecisionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DecisionsService, MOCKS);

    expect(instance).toBeInstanceOf(DecisionsService);
  });

  it("decides nothing of a type the configuration does not list", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DecisionsService, MOCKS);
    const snapshot = { directory: "nowhere", paths: [] };

    expect(
      instance.decide({
        all: { after: [item], before: [] },
        branch: {
          after: snapshot,
          before: snapshot,
          files: [],
          renames: new Map(),
          root: ".",
        },
        pairs: [{ after: item, before: undefined }],
        readable: { after: [item], before: [] },
        settings: {
          ignore: [],
          projects: { configuration: "c.ts", marker: "**/project.json" },
          types: [],
        },
        unreadableFolders: [],
      }),
    ).toStrictEqual([]);
  });
});
