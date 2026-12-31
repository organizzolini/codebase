import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  EntriesService,
  ExecutionService,
  GIT_LOCATION_VARIABLES,
  LinksService,
  ProjectMovesService,
  ScratchService,
  SnapshotsService,
} from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClassificationService } from "../src/modules/changes/modules/classification/classification.service";
import { ContentsService } from "../src/modules/changes/modules/classification/modules/contents/contents.service";
import { DecisionsService } from "../src/modules/changes/modules/classification/modules/decisions/decisions.service";
import { LinesService } from "../src/modules/changes/modules/classification/modules/lines/lines.service";
import { OwnershipService } from "../src/modules/changes/modules/classification/modules/ownership/ownership.service";
import { PairingService } from "../src/modules/changes/modules/classification/modules/pairing/pairing.service";
import { UnlistedService } from "../src/modules/changes/modules/classification/modules/unlisted/unlisted.service";
import { ItemsService } from "../src/modules/changes/modules/items/items.service";
import { NamesService } from "../src/modules/changes/modules/items/modules/names/names.service";
import { ProjectsService } from "../src/modules/changes/modules/projects/projects.service";
import { HclSyntaxService } from "../src/modules/syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../src/modules/syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../src/modules/syntax/syntax.service";

import type { Classification } from "../src/modules/changes/modules/classification/classification.types";
import type { ItemSearch } from "../src/modules/changes/modules/items/items.types";
import type { ResolvedCodometerChangeType } from "@codometer/input";

/** A resolved type, as the configuration would have filled it in. */
function changeType(
  label: string,
  overrides: Partial<ResolvedCodometerChangeType> = {},
): ResolvedCodometerChangeType {
  return {
    changes: ["created", "updated", "deleted", "moved"],
    countsIgnored: false,
    emoji: "🧱",
    exclude: [],
    extent: "file",
    files: [],
    folders: [],
    label,
    name: {
      from: "file",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
    plural: label,
    selector: undefined,
    ...overrides,
  };
}

/** A type of classes or members carrying a decorator. */
function withDecorator(
  label: string,
  node: string,
  decorator: string,
  overrides: Partial<ResolvedCodometerChangeType> = {},
): ResolvedCodometerChangeType {
  return changeType(label, {
    extent: "declaration",
    files: ["**/*.ts"],
    name: {
      from: "declaration",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
    selector: `${node}:has(> Decorator[expression.callee.name='${decorator}'])`,
    ...overrides,
  });
}

/** Sample types, one for each kind of extent. */
export const TYPES: ResolvedCodometerChangeType[] = [
  changeType("skill", {
    countsIgnored: true,
    extent: "folder",
    folders: ["skills/*"],
    name: {
      from: "folder",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
  }),
  changeType("manifest", { files: ["**/package.json"] }),
  changeType("project", {
    changes: ["created", "deleted", "moved"],
    extent: "folder",
    files: ["**/project.json"],
    name: {
      from: "folder",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
  }),
  withDecorator("entity", "ClassDeclaration", "Entity"),
  changeType("migration", {
    extent: "stem",
    files: ["**/migrations/*-migration.ts"],
  }),
  withDecorator("query", "MethodDefinition", "Query"),
  withDecorator("module", "ClassDeclaration", "Module", {
    extent: "folder",
    files: ["**/*.module.ts"],
    name: {
      from: "file",
      prefix: undefined,
      selectors: [],
      trimSuffix: ".module.ts",
    },
  }),
];

/** The branch of a test repository. */
export interface Repository {
  git: (...args: string[]) => void;
  /** Moves a file or folder, as `git mv` does. */
  move: (from: string, to: string) => void;
  remove: (filePath: string) => void;
  root: string;
  write: (files: Record<string, Buffer | string>) => void;
}

/** What a test repository holds, and what its branch does to it. */
export interface Scenario {
  /** The files on `main`. */
  before: Record<string, string>;
  /** Changes the working tree of the branch. */
  change: (repository: Repository) => void;
  ignore?: string[];
  types?: ResolvedCodometerChangeType[];
}

/** Runs a scenario through the real snapshots, items and classification. */
export async function classify({
  before,
  change,
  ignore = ["**/*.md", "**/*.test.ts"],
  types = TYPES,
}: Scenario): Promise<Classification> {
  const repository = createRepository(before);
  change(repository);

  const { instance: snapshots } = await buildTestingModule(SnapshotsService, {
    providers: [ExecutionService, LinksService, ScratchService],
  });
  const { instance: items } = await buildTestingModule(ItemsService, {
    providers: [
      HclSyntaxService,
      NamesService,
      ProjectsService,
      ScriptSyntaxService,
      ExecutionService,
      LinksService,
      EntriesService,
      ProjectMovesService,
      ScratchService,
      SnapshotsService,
      SyntaxService,
    ],
  });
  const { instance: classification } = await buildTestingModule(
    ClassificationService,
    {
      providers: [
        ContentsService,
        UnlistedService,
        DecisionsService,
        HclSyntaxService,
        ItemsService,
        LinesService,
        NamesService,
        OwnershipService,
        PairingService,
        ProjectsService,
        ScriptSyntaxService,
        ExecutionService,
        LinksService,
        EntriesService,
        ProjectMovesService,
        ScratchService,
        SnapshotsService,
        SyntaxService,
      ],
    },
  );
  const settings = {
    ignore,
    projects: {
      configuration: "codometer.config.ts",
      marker: "**/project.json",
    },
    types,
  };

  const branch = snapshots.open({
    base: "main",
    head: undefined,
    prefix: "codometer-changes-",
    workingDirectory: repository.root,
  });

  try {
    const changedPaths = branch.files.flatMap(({ after, before: old }) =>
      [old, after].filter((each) => each !== undefined),
    );
    const search = (snapshot: typeof branch.after): ItemSearch =>
      items.find({ changedPaths, rootName: "whole", settings, snapshot });

    return classification.classify({
      after: search(branch.after),
      before: search(branch.before),
      branch,
      settings,
    });
  } finally {
    snapshots.remove(branch);
  }
}

/** A repository on a branch off a `main` holding `files`. */
export function createRepository(files: Record<string, string>): Repository {
  const root = createTemporaryDirectory("classification");
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !GIT_LOCATION_VARIABLES.has(name),
    ),
  );
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", root, ...args], {
      env: environment,
      stdio: "pipe",
    });
  };
  const repository: Repository = {
    git,
    move: (from, to) => {
      mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
      git("mv", from, to);
    },
    remove: (filePath) => {
      rmSync(path.join(root, filePath), { recursive: true });
    },
    root,
    write: (written) => {
      for (const [filePath, content] of Object.entries(written)) {
        mkdirSync(path.dirname(path.join(root, filePath)), { recursive: true });
        writeFileSync(path.join(root, filePath), content);
      }
    },
  };

  git("init", "--initial-branch", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  writeFileTree(root, files);
  git("add", "--all");
  git("commit", "--allow-empty", "--message", "main");
  git("switch", "--create", "branch");

  return repository;
}

/** Each item as `change type name path`. */
export function rows({ items }: Classification): string[] {
  return items.map(
    ({ change, name, path: link, type }) => `${change} ${type} ${name} ${link}`,
  );
}

/** A class carrying `@Module`. */
export const moduleOf = (name: string): string =>
  `@Module({})\nexport class ${name} {}\n`;

/** A resolver holding the given queries, each returning its name. */
export function resolverOf(queries: string[], imports = ""): string {
  const members = queries.map(
    (query) => `  @Query()\n  ${query}() {\n    return "${query}";\n  }\n`,
  );

  return `import { Query } from "graph";\n${imports}\nexport class Resolver {\n  value = 1;\n\n${members.join("\n")}}\n`;
}
