import { existsSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  createTemporaryDirectory,
  overrideEnvironment,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
// The package's surface, which callers name these from.
import { InvalidPrefixError, SideOutputError } from "../../../../index";
import { ExecutionService } from "../../../execution/execution.service";

import { SidesService } from "./sides.service";

import type { Branch, Snapshot } from "../../snapshots.types";
import type { ExchangeArguments } from "./sides.types";

const PREFIX = "sides-exchange-test-";

/** Echoes its request and folder, or does what the request says. */
const SCRIPT = String.raw`
const fs = require("node:fs");
const [requestPath, outputPath] = process.argv.slice(-2);
const request = JSON.parse(fs.readFileSync(requestPath, "utf8"));
process.stdout.write(request.name + " printed\n");
process.stderr.write(request.name + " warned " + requestPath + "\n");
if (request.marker) process.stderr.write(request.marker);
if (request.signal) process.kill(process.pid, request.signal);
else if (request.status) process.exit(request.status);
else if (request.written !== null)
  fs.writeFileSync(outputPath, request.written ?? JSON.stringify({ name: request.name, cwd: process.cwd(), requestPath }));
`;

const output = z.object({
  cwd: z.string(),
  name: z.string(),
  requestPath: z.string(),
});

type Output = z.infer<typeof output>;

/** The service, with a real `ExecutionService`. */
async function build(): Promise<{
  execution: ExecutionService;
  service: SidesService;
}> {
  const { instance, module } = await buildTestingModule(SidesService, {
    providers: [ExecutionService],
  });
  const service: SidesService = instance;

  return { execution: module.get(ExecutionService), service };
}

/** A branch and a script, in real folders. */
function createScenario(): { branch: Branch; script: string } {
  const root = realpathSync(
    createTemporaryDirectory("sides-exchange", TEMPORARY_ROOT),
  );
  writeFileTree(root, {
    "package.json": '{ "type": "commonjs" }',
    "script.js": SCRIPT,
  });

  return {
    branch: {
      after: { directory: path.join(root, "after"), paths: [] },
      before: { directory: path.join(root, "before"), paths: [] },
      files: [],
      renames: new Map(),
      root,
    },
    script: path.join(root, "script.js"),
  };
}

/** Exchanges with both sides, each request its side's name and `extra`. */
const exchange = (
  extra: (side: "after" | "before") => object = () => ({}),
): ExchangeArguments<Output> => {
  const { branch, script } = createScenario();

  return {
    branch,
    output,
    prefix: PREFIX,
    request: (side: Snapshot) => {
      const name = side === branch.before ? "before" : "after";

      return { name, ...extra(name) };
    },
    script,
  };
};

/** The temporary folders of this prefix still there. */
const leftovers = (): string[] =>
  readdirSync(tmpdir()).filter((name) => name.startsWith(PREFIX));

/** What an exchange threw. */
async function failureOf(run: Promise<unknown>): Promise<Error> {
  try {
    await run;
  } catch (error: unknown) {
    if (error instanceof Error) {
      return error;
    }
  }

  throw new Error("no error was thrown");
}

describe(`${SidesService.name}.exchange`, () => {
  const originalFlags = process.execArgv;

  beforeEach(() => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
  });

  afterEach(() => {
    process.execArgv = originalFlags;
    vi.restoreAllMocks();
  });

  it("returns each side's output, from this process's folder, and removes its files", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const { after, before } = await service.exchange(exchange());

    expect(before).toMatchObject({ cwd: process.cwd(), name: "before" });
    expect(after).toMatchObject({ cwd: process.cwd(), name: "after" });
    expect(path.basename(path.dirname(after?.requestPath ?? ""))).toContain(
      PREFIX,
    );
    expect(existsSync(after?.requestPath ?? "")).toBe(false);
    expect(leftovers()).toStrictEqual([]);
  });

  it("checks each side against its own schema", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const options = exchange();

    const results = await service.exchange({
      ...options,
      output: (side) =>
        z.object({
          name: z.literal(side === options.branch.before ? "before" : "after"),
        }),
    });

    expect(results).toStrictEqual({
      after: { name: "after" },
      before: { name: "before" },
    });
  });

  it("starts nothing for a side with no request", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const started = vi.spyOn(execution, "executeAsync");
    const options = exchange();

    const { after, before } = await service.exchange({
      ...options,
      request: (side) =>
        side === options.branch.before ? undefined : { name: "after" },
    });

    expect(before).toBeUndefined();
    expect(after?.name).toBe("after");
    expect(started).toHaveBeenCalledTimes(1);
  });

  it("does nothing at all with no request for either side", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const started = vi.spyOn(execution, "executeAsync");

    await expect(
      service.exchange({ ...exchange(), request: () => {} }),
    ).resolves.toStrictEqual({
      after: undefined,
      before: undefined,
    });
    expect(started).not.toHaveBeenCalled();
  });

  it("passes on what both sides logged to standard error, the before side first", async () => {
    expect.hasAssertions();

    const written = vi.mocked(process.stderr.write);
    const { service } = await build();

    await service.exchange(exchange());

    expect(written.mock.calls.map(([text]) => String(text))).toStrictEqual([
      expect.stringMatching(/^before printed\nbefore warned /) as string,
      expect.stringMatching(/^after printed\nafter warned /) as string,
    ]);
  });

  it.each(["", "a/b"])("refuses the prefix %o", async (prefix) => {
    expect.hasAssertions();

    const { service } = await build();

    await expect(service.exchange({ ...exchange(), prefix })).rejects.toThrow(
      InvalidPrefixError,
    );
  });

  it.each([
    { what: "none", written: null },
    { what: "no JSON", written: "nope" },
    { what: "another shape", written: "{}" },
  ])(
    "refuses an output file holding $what, naming no temporary folder",
    async ({ written }) => {
      expect.hasAssertions();

      const { service } = await build();
      const error = await failureOf(
        service.exchange(
          exchange((side) => (side === "before" ? { written } : {})),
        ),
      );

      expect(error).toBeInstanceOf(SideOutputError);
      expect(error.message).toContain(
        "the side before the branch wrote no output that can be read",
      );
      expect(error.stack).not.toContain(PREFIX);
      expect(leftovers()).toStrictEqual([]);
    },
  );

  it("names both sides when both write bad output", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const error = await failureOf(
      service.exchange(exchange(() => ({ written: "nope" }))),
    );

    expect(error).toBeInstanceOf(SideOutputError);
    expect(error.message).toMatch(
      /^❌ the side before the branch wrote no output .*\n❌ the side after wrote no output /,
    );
    expect(error.stack).not.toContain(PREFIX);
  });

  it("names no temporary folder when a request cannot be written", async () => {
    expect.hasAssertions();

    const { service } = await build();
    // Serialized once the folder exists, so this takes it away before the write.
    const toJSON = (): object => {
      for (const name of leftovers()) {
        rmSync(path.join(tmpdir(), name), { force: true, recursive: true });
      }

      return {};
    };
    const error = await failureOf(
      service.exchange({ ...exchange(), request: () => ({ toJSON }) }),
    );

    expect(error.message).toContain(
      "❌ the side before the branch could not be asked",
    );
    expect(error.stack).not.toContain(PREFIX);
  });

  it("relays what a failed exchange's error does not hold", async () => {
    expect.hasAssertions();

    const written = vi.mocked(process.stderr.write);
    const { service } = await build();
    const error = await failureOf(
      service.exchange(
        exchange((side) => (side === "before" ? { status: 3 } : {})),
      ),
    );
    const relayed = written.mock.calls.map(([text]) => String(text));

    expect(error.message).toContain("before warned");
    expect(relayed).toStrictEqual([
      "before printed\n",
      "after printed\nafter warned after.request.json\n",
    ]);
  });

  it("relays what a killed side logged ahead of the tail its error holds", async () => {
    expect.hasAssertions();

    const written = vi.mocked(process.stderr.write);
    const { service } = await build();
    const marker = `${"x".repeat(5000)}\nFATAL ERROR: heap\n----- Native stack trace -----\n 1: 0xdead\n`;
    const error = await failureOf(
      service.exchange({
        ...exchange((side) =>
          side === "before" ? { marker, signal: "SIGABRT" } : {},
        ),
      }),
    );
    const relayed = String(written.mock.calls[0]?.[0]);

    expect(relayed).toContain("before printed\nbefore warned");
    expect(relayed).not.toContain("FATAL ERROR");
    expect(relayed).not.toContain("0xdead");
    expect(relayed.split("x").length + error.message.split("x").length).toBe(
      5002,
    );
  });

  it("reports a side that exits with a status, naming no temporary folder", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const error = await failureOf(
      service.exchange(
        exchange((side) => (side === "after" ? { status: 3 } : {})),
      ),
    );

    expect(error.message).toBe(
      "❌ the side after exited 3\nafter warned after.request.json",
    );
    expect(error.stack).not.toContain(PREFIX);
    expect(leftovers()).toStrictEqual([]);
  });

  it.each([
    { memory: ": it probably ran out of memory", signal: "SIGKILL" },
    { memory: ": it probably ran out of memory", signal: "SIGABRT" },
    { memory: "", signal: "SIGTERM" },
  ])(
    "says a side was killed by $signal, without the native stack",
    async ({ memory, signal }) => {
      expect.hasAssertions();

      const { service } = await build();
      const marker = `${"x".repeat(5000)}\nFATAL ERROR: heap\n----- Native stack trace -----\n 1: 0xdead node::Abort\n`;
      const error = await failureOf(
        service.exchange(
          exchange((side) => (side === "before" ? { marker, signal } : {})),
        ),
      );

      expect(error.message).toContain(
        `❌ the side before the branch was killed by ${signal}${memory}\n`,
      );
      expect(error.message).toContain("FATAL ERROR: heap");
      expect(error.message).not.toContain("0xdead");
      expect(error.message.length).toBeLessThan(2200);
      expect(error.stack).not.toContain(PREFIX);
      expect(leftovers()).toStrictEqual([]);
    },
  );

  it.each([
    ["--inspect"],
    ["--inspect=9230"],
    ["--inspect-brk"],
    ["--inspect-brk=0.0.0.0:9230"],
    ["--inspect_brk"],
    ["--inspect-wait"],
    ["--inspect-port", "9230"],
    ["--inspect_port", "9230"],
    ["--inspect-publish-uid", "http"],
    ["-e", "code()"],
    ["--eval", "code()"],
    ["--eval=code()"],
    ["-p", "code()"],
    ["--print", "code()"],
    ["--print=code()"],
    ["-pe", "code()"],
    ["-p", "-e", "code()"],
    ["--input-type", "module"],
    ["--input-type=module"],
    ["--watch"],
    ["--watch-path", "src"],
    ["--watch-path=src"],
    ["--watch-preserve-output"],
    ["--watch-kill-signal", "SIGINT"],
    ["--check"],
    ["-c"],
    ["--test"],
  ])("starts a child without %s %s %s", async (...flags) => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const started = vi.spyOn(execution, "executeAsync").mockResolvedValue({
      status: 1,
      stderr: "",
      stdout: "",
      timedOut: false,
    });
    process.execArgv = ["--import", "tsx", ...flags, "--no-warnings"];

    await failureOf(service.exchange(exchange()));

    expect(started.mock.calls[0]?.[0].slice(0, -3)).toStrictEqual([
      process.execPath,
      "--import",
      "tsx",
      "--no-warnings",
    ]);
  });

  it.each([
    {
      expected: ["--import", "@swc-node/register/esm-register"],
      flags: [],
      options: "--max-old-space-size=64",
      script: "script.ts",
      title: "gives a TypeScript script a loader when no flag names one",
    },
    {
      expected: ["--import", "tsx"],
      flags: ["--import", "tsx"],
      options: "",
      script: "script.ts",
      title: "leaves a TypeScript script the loader of this process",
    },
    {
      expected: [],
      flags: [],
      options: "--require=/node_modules/ts-node/register",
      script: "script.ts",
      title: "leaves a TypeScript script the loader NODE_OPTIONS names",
    },
    {
      expected: [],
      flags: [],
      options: `--import=data:text/javascript;base64,${Buffer.from('register("file:///node_modules/@swc-node/register/esm.mjs")').toString("base64")}`,
      script: "script.ts",
      title: "leaves a TypeScript script a loader a data URL registers",
    },
    {
      expected: [
        "--import",
        "/instrumentation.mjs",
        "--import",
        "@swc-node/register/esm-register",
      ],
      flags: ["--import", "/instrumentation.mjs"],
      options: "--require=/monitoring.cjs",
      script: "script.ts",
      title: "gives a TypeScript script a loader beside other preloads",
    },
    {
      expected: [],
      flags: [],
      options: "",
      script: "script.js",
      title: "gives a JavaScript script no loader",
    },
  ])("$title", async ({ expected, flags, options, script }) => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const started = vi.spyOn(execution, "executeAsync").mockResolvedValue({
      status: 1,
      stderr: "",
      stdout: "",
      timedOut: false,
    });
    overrideEnvironment({ NODE_OPTIONS: options });
    process.execArgv = flags;

    await failureOf(service.exchange({ ...exchange(), script }));

    expect(started.mock.calls[0]?.[0].slice(1, -3)).toStrictEqual(expected);
  });
});
