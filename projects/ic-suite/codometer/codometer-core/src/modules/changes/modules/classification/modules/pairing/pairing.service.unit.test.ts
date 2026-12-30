import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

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

import { PairingService } from "./pairing.service";

import type { TreeItem } from "../../../items/items.types";
import type { ChangedFile } from "@codebase/processes";
import type { ResolvedCodometerChangeType } from "@codometer/input";

const PROVIDERS = [
  HclSyntaxService,
  ItemsService,
  LinesService,
  NamesService,
  OwnershipService,
  ProjectsService,
  ScriptSyntaxService,
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
  SyntaxService,
];

/** A `folders` item, whose path is its folder and which has no code. */
function folder(name: string, at: string): TreeItem {
  return { ...item(name, at, ""), extent: { kind: "folder", path: at } };
}

/** An item of a type, named, placed, and holding `code`. */
function item(
  name: string,
  at: string,
  code = `the code of ${name}`,
  kind: TreeItem["extent"]["kind"] = "declaration",
  type = "thing",
): TreeItem {
  return {
    extent: { kind, path: kind === "folder" ? path.dirname(at) : at },
    name,
    path: at,
    project: code,
    span: undefined,
    type,
  };
}

const renamed = (before: string, after: string): ChangedFile => ({
  after,
  before,
  edits: 0,
});

describe(PairingService, () => {
  let service: PairingService;

  /** Each pair as `before>after`, by name and path. */
  function pair(
    before: TreeItem[],
    after: TreeItem[],
    files: ChangedFile[] = [],
    paths: string[] = [],
  ): string[] {
    const written = (each: TreeItem | undefined): string =>
      each ? `${each.name}@${each.path}` : "";
    const snapshot = { directory: "", paths };

    return service
      .pair({
        after,
        before,
        branch: {
          after: snapshot,
          before: snapshot,
          files,
          // Every file here was renamed.
          renames: new Map(
            files.map((file) => [String(file.before), String(file.after)]),
          ),
          root: "",
        },
        settings: {
          ignore: [],
          projects: { configuration: "c.ts", marker: "**/project.json" },
          types: [
            createMock<ResolvedCodometerChangeType>({
              countsIgnored: false,
              label: "thing",
            }),
          ],
        },
      })
      .map((each) => `${written(each.before)}>${written(each.after)}`);
  }

  beforeAll(async () => {
    const { instance, mock } = await buildTestingModule(PairingService, {
      mocks: [ContentsService],
      providers: PROVIDERS,
    });
    // The code of an item is whatever it was made to hold.
    mock(ContentsService).readDeclaration.mockImplementation(
      (_, each) => each.project,
    );
    mock(ContentsService).readCode.mockReturnValue("");
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PairingService, {
      mocks: [ContentsService],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(PairingService);
  });

  it("pairs by path and name, identical code first", () => {
    expect(
      pair(
        [item("a", "x.ts", "one"), item("a", "x.ts", "two")],
        [item("a", "x.ts", "two")],
      ),
    ).toStrictEqual(["a@x.ts>a@x.ts", "a@x.ts>"]);
    expect(
      pair(
        [item("a", "x.ts", "one"), item("a", "x.ts", "two")],
        [item("a", "x.ts", "three"), item("a", "x.ts", "four")],
      ),
    ).toStrictEqual(["a@x.ts>a@x.ts", "a@x.ts>a@x.ts"]);
  });

  it("follows git's renames", () => {
    expect(
      pair(
        [item("a", "x.ts"), item("b", "x.ts")],
        [item("a", "y.ts"), item("b", "y.ts")],
        [renamed("x.ts", "y.ts")],
      ),
    ).toStrictEqual(["a@x.ts>a@y.ts", "b@x.ts>b@y.ts"]);
  });

  it("pairs a name with identical code across paths, however many", () => {
    expect(
      pair(
        [item("a", "x.ts", "one"), item("a", "y.ts", "two")],
        [item("a", "v.ts", "two"), item("a", "w.ts", "one")],
      ),
    ).toStrictEqual(["a@x.ts>a@w.ts", "a@y.ts>a@v.ts"]);
  });

  it("pairs the only two at a path when alike, or when a file", () => {
    expect(
      pair(
        [item("old", "x.ts", "a long shared line\nold")],
        [item("new", "x.ts", "a long shared line\nnew")],
      ),
    ).toStrictEqual(["old@x.ts>new@x.ts"]);
    expect(
      pair([item("old", "x.ts", "users")], [item("new", "x.ts", "invoices")]),
    ).toStrictEqual(["old@x.ts>", ">new@x.ts"]);
    expect(
      pair(
        [item("old", "x.ts", "users", "file")],
        [item("new", "x.ts", "invoices", "file")],
      ),
    ).toStrictEqual(["old@x.ts>new@x.ts"]);
  });

  it("pairs a name across paths only when alike", () => {
    expect(
      pair(
        [item("a", "x.ts", "a long shared line\nold")],
        [item("a", "y.ts", "a long shared line\nnew")],
      ),
    ).toStrictEqual(["a@x.ts>a@y.ts"]);
    expect(
      pair([item("a", "x.ts", "users")], [item("a", "y.ts", "invoices")]),
    ).toStrictEqual(["a@x.ts>", ">a@y.ts"]);
    expect(pair([folder("a", "s/a")], [folder("a", "t/a")])).toStrictEqual([
      "a@s/a>",
      ">a@t/a",
    ]);
  });

  it("pairs nothing of another type", () => {
    expect(
      pair(
        [item("a", "x.ts")],
        [item("a", "x.ts", "the code of a", "declaration", "other")],
      ),
    ).toStrictEqual(["a@x.ts>", ">a@x.ts"]);
  });

  it("follows a folder to where most of its files went", () => {
    expect(
      pair(
        [folder("old", "s/old")],
        [folder("new", "s/new"), folder("odd", "s/odd")],
        [
          renamed("s/old/a.md", "s/odd/a.md"),
          renamed("s/old/b.md", "s/new/b.md"),
          renamed("s/old/c.md", "s/new/c.md"),
          renamed("s/old/d.md", "s/new/e.md"),
          { after: "s/new/f.md", before: undefined, edits: 1 },
        ],
      ),
    ).toStrictEqual(["old@s/old>new@s/new", ">odd@s/odd"]);
  });

  it("keeps a folder that still holds files where it is", () => {
    expect(
      pair(
        [folder("old", "s/old")],
        [folder("old", "s/old"), folder("new", "s/new")],
        [renamed("s/old/a.md", "s/new/a.md")],
        ["s/old/b.md"],
      ),
    ).toStrictEqual(["old@s/old>old@s/old", ">new@s/new"]);
  });

  it("lets a folder that loses one take another it holds by itself", () => {
    const moved = ["a", "b"].map((file) =>
      renamed(`s/x/${file}`, `s/n/in/${file}`),
    );
    const files = [
      ...moved,
      renamed("s/x/c", "s/n/c"),
      ...["d", "e", "f", "g"].map((file) =>
        renamed(`s/y/${file}`, `s/n/${file}`),
      ),
    ];

    expect(
      pair(
        [folder("x", "s/x"), folder("y", "s/y")],
        [folder("outer", "s/n"), folder("inner", "s/n/in")],
        files,
        files.map((file) => String(file.before)),
      ).toSorted(),
    ).toStrictEqual(["x@s/x>inner@s/n/in", "y@s/y>outer@s/n"]);
  });
});
