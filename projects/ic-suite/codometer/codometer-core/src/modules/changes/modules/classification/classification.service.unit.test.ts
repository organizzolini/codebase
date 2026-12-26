import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../syntax/syntax.service";
import { ItemsService } from "../items/items.service";
import { NamesService } from "../items/modules/names/names.service";
import { ProjectsService } from "../projects/projects.service";
import { SnapshotsService } from "../snapshots/snapshots.service";

import { ClassificationService } from "./classification.service";
import { ContentsService } from "./modules/contents/contents.service";
import { DecisionsService } from "./modules/decisions/decisions.service";
import { LinesService } from "./modules/lines/lines.service";
import { OwnershipService } from "./modules/ownership/ownership.service";
import { PairingService } from "./modules/pairing/pairing.service";
import { UnlistedService } from "./modules/unlisted/unlisted.service";

import type { ClassifyArguments } from "./classification.types";

const PROVIDERS = [
  DecisionsService,
  HclSyntaxService,
  LinesService,
  NamesService,
  OwnershipService,
  PairingService,
  ProjectsService,
  ScriptSyntaxService,
  SnapshotsService,
  SyntaxService,
  UnlistedService,
];

describe(ClassificationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClassificationService, {
      mocks: [ContentsService, ItemsService],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ClassificationService);
  });

  it("finds nothing in a branch that changed nothing", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ClassificationService, {
      mocks: [ContentsService, ItemsService],
      providers: PROVIDERS,
    });
    const search = { failures: [], items: [], unreadTypes: [] };

    const snapshot = { directory: "nowhere", paths: [] };
    const nothing: ClassifyArguments = {
      after: search,
      before: search,
      branch: {
        after: snapshot,
        before: snapshot,
        files: [],
        renames: new Map(),
        root: ".",
      },
      settings: {
        ignore: [],
        projects: { configuration: "c.ts", marker: "**/project.json" },
        types: [],
      },
    };

    expect(instance.classify(nothing)).toStrictEqual({
      failures: [],
      items: [],
      unlisted: [],
      unreadTypes: [],
    });
  });
});
