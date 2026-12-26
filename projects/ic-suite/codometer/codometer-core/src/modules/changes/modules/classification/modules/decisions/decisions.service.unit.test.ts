import { describe, expect, it } from "vitest";

import {
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "../../../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../../../syntax/syntax.service";
import { ItemsService } from "../../../items/items.service";
import { NamesService } from "../../../items/modules/names/names.service";
import { ProjectsService } from "../../../projects/projects.service";
import { ContentsService } from "../contents/contents.service";
import { LinesService } from "../lines/lines.service";
import { OwnershipService } from "../ownership/ownership.service";

import { DecisionsService } from "./decisions.service";

import type { TreeItem } from "../../../items/items.types";

const MOCKS = {
  mocks: [ContentsService],
  providers: [
    LinesService,
    OwnershipService,
    ItemsService,
    NamesService,
    SyntaxService,
    HclSyntaxService,
    ScriptSyntaxService,
    ProjectsService,
    ExecutionService,
    LinksService,
    ScratchService,
    SnapshotsService,
  ],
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
