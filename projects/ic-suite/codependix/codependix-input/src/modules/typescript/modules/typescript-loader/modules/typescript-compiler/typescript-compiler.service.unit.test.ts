import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptProjectModule } from "../../../typescript-project/typescript-project.module";
import { TypescriptProjectService } from "../../../typescript-project/typescript-project.service";

import { TypescriptCompilerService } from "./typescript-compiler.service";

import type { TypescriptProject } from "../../../../typescript.types";

/** Each test compiles a program, slow on a busy machine. */
const PROGRAMS = { timeout: 60_000 };

describe(TypescriptCompilerService, PROGRAMS, () => {
  let project: TypescriptProject;
  let service: TypescriptCompilerService;

  beforeEach(async () => {
    const root = createTemporaryDirectory("codependix-compiler");
    project = {
      absoluteRoot: root,
      name: "example",
      tsconfigPath: path.join(root, "tsconfig.json"),
    };
    ({ instance: service } = await buildTestingModule(
      TypescriptCompilerService,
      { imports: [TypescriptProjectModule] },
    ));
  });

  /** Writes files, and gives the path of the first. */
  function write(files: Record<string, string>): string {
    writeFileTree(project.absoluteRoot, files);

    return path.join(project.absoluteRoot, Object.keys(files)[0] ?? "");
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TypescriptCompilerService, {
      mocks: [TypescriptProjectService],
    });

    expect(instance).toBeInstanceOf(TypescriptCompilerService);
  });

  it("compiles a file to the kind of module its package says it is", () => {
    const fileName = write({
      "index.ts": 'export { join } from "node:path";\n',
      "package.json": "{}",
    });

    expect(service.compile(fileName, service.readOptions(project))).toContain(
      "require(",
    );

    write({ "package.json": '{ "type": "module" }' });

    expect(service.compile(fileName, service.readOptions(project))).toContain(
      "export {",
    );
  });

  it("compiles the ES modules of a program alone, without what only types", () => {
    const fileName = write({
      "index.mts": 'export { Name, value } from "./value.mjs";\n',
      "types.d.mts": "export type Declared = string;\n",
      "value.mts":
        "export interface Name {}\nexport const value: number = 1;\n",
      "written.cts": "export const written = 1;\n",
    });
    const compiled = service.compileProgram(
      [fileName, path.join(project.absoluteRoot, "written.cts")],
      service.readOptions(project),
    );

    expect(
      [...compiled.keys()].map((name) => path.basename(name)),
    ).toStrictEqual(["value.mts", "index.mts"]);
    expect(compiled.get(fileName)).toBe(
      'export { value } from "./value.mjs";\n',
    );
  });

  it("leaves what Node runs, and an installed file, as they are", () => {
    const decorated = "@Marked()\nclass Thing {}\n";
    const installed = write({
      "node_modules/installed/index.js": decorated,
    });

    expect(service.isCompiled(installed)).toBe(false);
    expect(service.isCompiled(write({ "a.js": decorated }))).toBe(true);
    expect(service.isCompiled(write({ "b.js": "class Thing {}\n" }))).toBe(
      false,
    );
    expect(service.isCompiled("/a.ts")).toBe(true);
    expect(service.isCompiled("/a.d.ts")).toBe(false);
    expect(
      service.resolve("./a", installed, service.readOptions(project)),
    ).toBeUndefined();
  });
});
