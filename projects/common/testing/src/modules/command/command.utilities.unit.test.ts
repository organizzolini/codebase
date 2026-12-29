import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { INHERITED_ENVIRONMENT_KEYS } from "./command.constants";
import {
  createCommand,
  readTaskOutput,
  sanitizeEnvironment,
  withLocalBinaries,
  withoutNodeWarnings,
} from "./command.utilities";

// 🧪 Tests

describe("command", () => {
  describe(withoutNodeWarnings, () => {
    const WARNING =
      "(node:4713) [DEP0205] DeprecationWarning: `module.register()` is deprecated. Use `module.registerHooks()` instead.\n" +
      "(Use `node --trace-deprecation ...` to show where the warning was created)\n";

    it("drops a Node warning and its trace hint, keeping what the command wrote", () => {
      expect(withoutNodeWarnings(`diagnostic${WARNING}`)).toBe("diagnostic");
    });

    it("drops a warning that sits between two lines of real output", () => {
      expect(withoutNodeWarnings(`first\n${WARNING}second\n`)).toBe(
        "first\nsecond\n",
      );
    });

    it("drops every warning when Node prints several", () => {
      expect(withoutNodeWarnings(WARNING + WARNING)).toBe("");
    });

    it("leaves output that merely mentions a warning untouched", () => {
      const output = "Warning: the cache is cold\n";

      expect(withoutNodeWarnings(output)).toBe(output);
    });

    it("leaves empty output empty", () => {
      expect(withoutNodeWarnings("")).toBe("");
    });
  });

  describe(sanitizeEnvironment, () => {
    it("keeps only the inherited keys and drops everything else", () => {
      const environment = sanitizeEnvironment({
        npm_config_registry: "https://example.test",
        NX_DAEMON: "true",
        PATH: "/bin",
        SECRET_TOKEN: "hunter2",
      });

      expect(environment).toStrictEqual({ PATH: "/bin" });
      expect(INHERITED_ENVIRONMENT_KEYS).toContain("PATH");
    });

    it("skips an inherited key that is unset and lets overrides win", () => {
      const environment = sanitizeEnvironment(
        { HOME: "/home/real", PATH: undefined },
        { CUSTOM: "1", HOME: "/sandbox" },
      );

      expect(environment).toStrictEqual({ CUSTOM: "1", HOME: "/sandbox" });
    });
  });

  describe(createCommand, () => {
    const directory = process.cwd();

    it("captures output and the exit code", async () => {
      const result = await createCommand("node", [
        "-e",
        "process.stdout.write('out');process.stderr.write('err');process.exit(3)",
      ])
        .inDirectory(directory)
        .run();

      expect(result).toMatchObject({
        exitCode: 3,
        stderr: "err",
        stdout: "out",
        timedOut: false,
      });
    });

    it("hands the child only the sanitized environment plus its own variables", async () => {
      const result = await createCommand("node", [
        "-e",
        "process.stdout.write(JSON.stringify([process.env.CUSTOM, process.env.VITEST === undefined]))",
      ])
        .inDirectory(directory)
        .withEnvironment({ CUSTOM: "yes" })
        .run();

      expect(result.stdout).toBe('["yes",true]');
    });

    it("stops a command that outlives its timeout and says so", async () => {
      const result = await createCommand("node", [
        "-e",
        "setInterval(()=>{},1e3)",
      ])
        .inDirectory(directory)
        .withTimeout(200)
        .run();

      expect(result.timedOut).toBe(true);
      expect(result.exitCode).not.toBe(0);
    });

    it("reports a command that cannot start as a failure rather than throwing", async () => {
      const result = await createCommand("definitely-not-a-command-xyz", [])
        .inDirectory(directory)
        .run();

      expect(result.exitCode).not.toBe(0);
    });

    it.each([
      ["a final line break", "out\n", "err\n", "out", "err"],
      ["a final CRLF", "out\r\n", "err\r\n", "out", "err"],
      ["only one of several", "a\n\n", "b\n\n", "a\n", "b\n"],
      ["interior breaks", "a\nb", "c\nd", "a\nb", "c\nd"],
    ])(
      "strips %s from stdout and stderr, as execa did",
      async (_name, out, err, expectedOut, expectedErr) => {
        const result = await createCommand("node", [
          "-e",
          `process.stdout.write(${JSON.stringify(out)});process.stderr.write(${JSON.stringify(err)})`,
        ])
          .inDirectory(directory)
          .run();

        expect(result).toMatchObject({
          stderr: expectedErr,
          stdout: expectedOut,
        });
      },
    );

    it("reports no exit code for a command that cannot start", async () => {
      const result = await createCommand("definitely-not-a-command-xyz", [])
        .inDirectory(directory)
        .run();

      expect(result).toMatchObject({ exitCode: undefined, timedOut: false });
    });

    it("reports no exit code for a command killed by a signal", async () => {
      const result = await createCommand("node", [
        "-e",
        "process.kill(process.pid,'SIGKILL')",
      ])
        .inDirectory(directory)
        .run();

      expect(result.exitCode).toBeUndefined();
    });

    it("finds a binary in a node_modules/.bin above its directory", async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "command-"));
      const bin = path.join(root, "node_modules/.bin");
      const nested = path.join(root, "packages/inner");
      fs.mkdirSync(bin, { recursive: true });
      fs.mkdirSync(nested, { recursive: true });
      fs.writeFileSync(
        path.join(bin, "local-tool"),
        "#!/bin/sh\necho local\n",
        {
          mode: 0o755,
        },
      );

      const result = await createCommand("local-tool")
        .inDirectory(nested)
        .run();

      fs.rmSync(root, { force: true, recursive: true });

      expect(result).toMatchObject({ exitCode: 0, stdout: "local" });
    });
  });

  describe(readTaskOutput, () => {
    it.each([
      [
        "a task that passed",
        "\n> nx run a:check\n\nReport\n\n> quoted\n\n\n\n NX   Successfully ran target check for project a\n\n\n  Run duration:      1s\n",
        "Report\n\n> quoted",
      ],
      [
        "a task that failed",
        "\n> nx run a:check\n\n\n> a:check\nReport\n\n\n  Run duration:      1s\n",
        "Report",
      ],
      [
        "a log line",
        "\n> nx run a:check\n\nINFO: b\nReport\n",
        "INFO: b\nReport",
      ],
      ["a silent task", "\n> nx run a:check\n\n\n\n", ""],
    ])("keeps all that %s printed", (_case, stdout, expected) => {
      expect(readTaskOutput(stdout)).toBe(expected);
    });
  });

  describe(withLocalBinaries, () => {
    it("puts each node_modules/.bin up the tree, then Node, ahead of PATH", () => {
      const PATH = withLocalBinaries({ PATH: "/bin" }, "/a/b")["PATH"];

      expect(PATH).toBe(
        [
          "/a/b/node_modules/.bin",
          "/a/node_modules/.bin",
          "/node_modules/.bin",
          path.dirname(process.execPath),
          "/bin",
        ].join(path.delimiter),
      );
    });

    it("works without an inherited PATH", () => {
      expect(withLocalBinaries({}, "/")["PATH"]).toBe(
        ["/node_modules/.bin", path.dirname(process.execPath)].join(
          path.delimiter,
        ),
      );
    });
  });
});
