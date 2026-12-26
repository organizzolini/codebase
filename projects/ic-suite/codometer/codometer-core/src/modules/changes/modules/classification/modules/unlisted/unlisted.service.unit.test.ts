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
import { OwnershipService } from "../ownership/ownership.service";

import { UnlistedService } from "./unlisted.service";

const MOCKS = {
  mocks: [ContentsService],
  providers: [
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

describe(UnlistedService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(UnlistedService, MOCKS);

    expect(instance).toBeInstanceOf(UnlistedService);
  });

  it("leaves a file unlisted unless every path it has is ignored", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(UnlistedService, MOCKS);
    const snapshot = { directory: "nowhere", paths: [] };

    expect(
      instance.find({
        branch: {
          after: snapshot,
          before: snapshot,
          files: [
            { after: "a.md", before: "b.md", edits: 0 },
            { after: "c.md", before: "c.ts", edits: 0 },
            { after: undefined, before: "d.md", edits: 1 },
          ],
          renames: new Map(),
          root: ".",
        },
        emitted: [],
        readable: { after: [], before: [] },
        settings: {
          ignore: ["*.md"],
          projects: { configuration: "c.ts", marker: "**/project.json" },
          types: [],
        },
        unreadable: new Set(),
      }),
    ).toStrictEqual(["c.md"]);
  });
});
