import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RunnerService } from "./runner.service";

import type {
  ConformetryLanguageValidator,
  PythonInterpreter,
} from "../../../languages/languages.types";
import type { PreparedValidationDocument } from "../../../template-discovery/template-discovery.types";

function createDocument(filename: string): PreparedValidationDocument {
  return {
    filename,
    instance: "instance",
    instanceFilePath: `/project/${filename}`,
    renderedTemplate: "template",
    templateFilePath: `/templates/${filename}`,
  };
}

function createValidator(args: {
  cleanFilenames?: string[];
  extensions: string[];
  seen?: string[];
}): ConformetryLanguageValidator {
  return {
    descriptor: { fileExtensions: args.extensions, name: "example" },
    validateDocument: (document) => {
      args.seen?.push(document.filename);

      if (args.cleanFilenames?.includes(document.filename) === true) {
        return { differences: [], totalWeight: 10 };
      }

      return {
        differences: [
          {
            differenceType: "code",
            fix: "Fix it.",
            message: `problem in ${document.filename}`,
          },
        ],
        totalWeight: 10,
      };
    },
  };
}

const PYTHON: PythonInterpreter = {
  command: "python3",
  workingDirectory: process.cwd(),
};

describe(RunnerService, () => {
  let service: RunnerService;

  beforeAll(async () => {
    const built = await buildTestingModule(RunnerService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunnerService);

    expect(instance).toBeInstanceOf(RunnerService);
  });

  it("only validates documents whose extension the validator claims", () => {
    const seen: string[] = [];

    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [
        createDocument("a.ts"),
        createDocument("b.md"),
        createDocument("c.ts"),
      ],
      python: PYTHON,
      validator: createValidator({ extensions: [".ts"], seen }),
    });

    expect(seen).toStrictEqual(["a.ts", "c.ts"]);
    expect(result.fileResults).toHaveLength(2);
  });

  it("groups differences under the file and template they came from", () => {
    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("a.ts")],
      python: PYTHON,
      validator: createValidator({ extensions: [".ts"] }),
    });

    expect(result.fileResults[0]).toStrictEqual({
      differences: [
        { differenceType: "code", fix: "Fix it.", message: "problem in a.ts" },
      ],
      filename: "a.ts",
      instanceFilePath: "/project/a.ts",
      templateFilePath: "/templates/a.ts",
      totalWeight: 10,
    });
  });

  it("drops conforming files so reports list only failures", () => {
    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("clean.ts"), createDocument("dirty.ts")],
      python: PYTHON,
      validator: createValidator({
        cleanFilenames: ["clean.ts"],
        extensions: [".ts"],
      }),
    });

    expect(result.fileResults).toHaveLength(1);
    expect(result.fileResults[0]?.filename).toBe("dirty.ts");
  });

  it("still counts a conforming file's weight toward the total", () => {
    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("clean.ts"), createDocument("dirty.ts")],
      python: PYTHON,
      validator: createValidator({
        cleanFilenames: ["clean.ts"],
        extensions: [".ts"],
      }),
    });

    // Both files weigh 10. Dropping the clean one from the denominator would
    // leave 10 instead of 20 and silently double every score.
    expect(result.totalWeight).toBe(20);
  });

  it("counts no weight for documents the validator does not claim", () => {
    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("only.md")],
      python: PYTHON,
      validator: createValidator({ extensions: [".ts"] }),
    });

    expect(result.totalWeight).toBe(0);
  });

  it("reports ok when no claimed document produces an error", () => {
    const result = service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("only.md")],
      python: PYTHON,
      validator: createValidator({ extensions: [".ts"] }),
    });

    expect(result.ok).toBe(true);
    expect(result.fileResults).toStrictEqual([]);
  });

  it("carries the language name and checked paths into the result", () => {
    const result = service.runValidator({
      checkedPaths: ["/project", "/other"],
      documents: [createDocument("a.ts")],
      python: PYTHON,
      validator: createValidator({ extensions: [".ts"] }),
    });

    expect(result.ok).toBe(false);
    expect(result.languageName).toBe("example");
    expect(result.checkedPaths).toStrictEqual(["/project", "/other"]);
  });

  it("hands every document the interpreter the run was given", () => {
    const validator = createValidator({ extensions: [".ts"] });
    const validateDocument = vi.spyOn(validator, "validateDocument");

    service.runValidator({
      checkedPaths: ["/project"],
      documents: [createDocument("a.ts")],
      python: PYTHON,
      validator,
    });

    expect(validateDocument).toHaveBeenCalledWith(expect.anything(), PYTHON);
  });
});
