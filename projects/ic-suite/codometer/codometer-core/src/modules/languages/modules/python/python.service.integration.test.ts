import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PythonService } from "./python.service";

describe(
  "the Python script, run by an interpreter",
  { timeout: 60_000 },
  () => {
    let service: PythonService;

    beforeAll(async () => {
      ({ instance: service } = await buildTestingModule(PythonService));
    });

    it("reads a result of more than a megabyte", () => {
      const workingDirectory = createTemporaryDirectory("python-long");
      const comments = 20_000;
      writeFileTree(workingDirectory, {
        "long.py": `# ${"a long comment ".repeat(5)}\nvalue = 1\n`.repeat(
          comments,
        ),
      });

      const result = service.analyze({
        command: "python3",
        pythonFiles: ["long.py"],
        workingDirectory,
      });

      expect(JSON.stringify(result).length).toBeGreaterThan(1024 * 1024);
      expect(result.comments).toBe(comments);
    });

    it("gives the reason of a command that stops before it reads a long list", () => {
      const pythonFiles = Array.from(
        { length: 2500 },
        (_file, index) => `${"folder/".repeat(10)}file-${index}.py`,
      );

      const workingDirectory = createTemporaryDirectory("python-unread");
      const analyze = (command: string) => () =>
        service.analyze({ command, pythonFiles, workingDirectory });

      // Node also reports EPIPE here, which says nothing of the cause.
      expect(analyze("echo 'no such environment' >&2; exit 1;")).toThrow(
        /: no such environment\.$/u,
      );
      expect(analyze("exit 3;")).toThrow(/: it exited with status 3\.$/u);
    });

    it("loads no module from the measured folder", () => {
      const workingDirectory = createTemporaryDirectory("python-names");
      const source = 'raise SystemExit("loaded")\n';
      writeFileTree(workingDirectory, {
        "app.py": "value = 1\n",
        "ast.py": source,
        "json.py": source,
      });

      const { files } = service.analyze({
        command: "python3",
        pythonFiles: ["app.py"],
        workingDirectory,
      });

      expect(files).toBe(1);
    });
  },
);
