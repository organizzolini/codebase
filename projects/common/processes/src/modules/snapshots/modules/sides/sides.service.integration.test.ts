import {
  existsSync,
  readdirSync,
  realpathSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import os, { tmpdir } from "node:os";
import path from "node:path";
import { setImmediate } from "node:timers/promises";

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
import {
  InvalidPrefixError,
  SideOutputError,
  SidesFailedError,
} from "../../../../index";
import { ExecutionService } from "../../../execution/execution.service";
import { ScratchService } from "../scratch/scratch.service";

import { SIDE_NAMES } from "./sides.constants";
import { SidesService } from "./sides.service";

import type { ExecutionResult } from "../../../execution/execution.types";
import type { Branch } from "../../snapshots.types";
import type { ExchangeArguments, Side } from "./sides.types";

const PREFIX = "sides-exchange-test-";

/** Echoes its request and folder, or does what the request says. */
const SCRIPT = String.raw`
const fs = require("node:fs");
const [requestPath, outputPath] = process.argv.slice(-2);
const request = JSON.parse(fs.readFileSync(requestPath, "utf8"));
process.stdout.write(request.name + " printed\n");
if (!request.quiet) process.stderr.write(request.name + " warned " + requestPath + "\n");
if (request.touch) fs.writeFileSync(request.touch, "");
if (request.awaits) {
  const end = Date.now() + 10_000;
  while (!fs.existsSync(request.awaits)) {
    if (Date.now() > end) process.exit(9);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
  }
}
if (request.marker) process.stderr.write(request.marker);
if (request.signal) process.kill(process.pid, request.signal);
else if (request.status) process.exit(request.status);
else if (request.written !== null)
  fs.writeFileSync(outputPath, request.written ?? JSON.stringify({ name: request.name, cwd: process.cwd(), requestPath, inherited: process.env.SIDES_INHERITED, given: process.env.SIDES_GIVEN, gitDirectory: process.env.GIT_DIR }));
`;

const output = z.object({
  cwd: z.string(),
  gitDirectory: z.string().optional(),
  given: z.string().optional(),
  inherited: z.string().optional(),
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
    providers: [ExecutionService, ScratchService],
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
  extra: (side: Side, branch: Branch) => object = () => ({}),
): ExchangeArguments<Output> => {
  const { branch, script } = createScenario();

  return {
    branch,
    outputSchema: output,
    prefix: PREFIX,
    requestFor: (_, side) => ({ name: side, ...extra(side, branch) }),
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

describe(SidesService, () => {
  const originalFlags = process.execArgv;

  beforeEach(() => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
  });

  afterEach(() => {
    process.execArgv = originalFlags;
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("runs both sides at once", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const marker = (root: string, side: Side): string => path.join(root, side);

    // Each side ends only once the other has started.
    await expect(
      service.exchange(
        exchange((side, { root }) => ({
          awaits: marker(root, side === "before" ? "after" : "before"),
          touch: marker(root, side),
        })),
      ),
    ).resolves.toMatchObject({
      after: { name: "after" },
      before: { name: "before" },
    });
  });

  it("starts each side with this process's environment", async () => {
    expect.hasAssertions();

    const { service } = await build();
    vi.stubEnv("SIDES_INHERITED", "inherited");

    const { after, before } = await service.exchange(exchange());

    expect([before?.inherited, after?.inherited]).toStrictEqual([
      "inherited",
      "inherited",
    ]);
  });

  it("starts each side clear of a git hook's variables", async () => {
    expect.hasAssertions();

    const { service } = await build();
    vi.stubEnv("GIT_DIR", path.join(tmpdir(), "elsewhere.git"));

    const { after, before } = await service.exchange(exchange());

    expect([before?.gitDirectory, after?.gitDirectory]).toStrictEqual([
      undefined,
      undefined,
    ]);
  });

  it("starts each side with what the caller makes of its environment", async () => {
    expect.hasAssertions();

    const { service } = await build();
    vi.stubEnv("GIT_DIR", path.join(tmpdir(), "elsewhere.git"));
    vi.stubEnv("SIDES_INHERITED", "inherited");
    const options = exchange();
    const offered: (string | undefined)[] = [];

    const { after, before } = await service.exchange({
      ...options,
      environmentFor: ({ directory }, environment) => {
        offered.push(environment["GIT_DIR"]);
        const { SIDES_INHERITED: _removed, ...kept } = environment;

        return { ...kept, SIDES_GIVEN: directory };
      },
    });

    expect([before?.given, after?.given]).toStrictEqual([
      options.branch.before.directory,
      options.branch.after.directory,
    ]);
    expect([before?.inherited, after?.inherited]).toStrictEqual([
      undefined,
      undefined,
    ]);
    expect(offered).toStrictEqual([undefined, undefined]);
    expect(process.env["SIDES_INHERITED"]).toBe("inherited");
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

  it("hands each callback a side's snapshot and its name", async () => {
    expect.hasAssertions();

    const { service } = await build();
    const options = exchange();
    const asked: [string, Side][] = [];

    const results = await service.exchange({
      ...options,
      outputSchema: (snapshot, side) => {
        asked.push([snapshot.directory, side]);

        return z.object({ name: z.literal(side) });
      },
      requestFor: (snapshot, side) => {
        asked.push([snapshot.directory, side]);

        return { name: side };
      },
    });

    expect(results).toStrictEqual({
      after: { name: "after" },
      before: { name: "before" },
    });
    expect(asked).toHaveLength(4);

    for (const [directory, side] of asked) {
      expect(directory).toBe(options.branch[side].directory);
    }
  });

  it("starts nothing for a side with no request", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const started = vi.spyOn(execution, "executeAsync");
    const { after, before } = await service.exchange({
      ...exchange(),
      requestFor: (_, side) => (side === "before" ? undefined : { name: side }),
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
      service.exchange({ ...exchange(), requestFor: () => {} }),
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

  it("removes only the day-old folders an interrupted exchange left", async () => {
    expect.hasAssertions();

    const temporary = createTemporaryDirectory("temporary", TEMPORARY_ROOT);
    const then = new Date(Date.now() - 2 * 86_400_000);

    for (const name of [`${PREFIX}old123`, "another-tool-old123"]) {
      const folder = path.join(temporary, name);
      writeFileTree(folder, { "before.request.json": "{}" });
      utimesSync(folder, then, then);
    }

    writeFileTree(path.join(temporary, `${PREFIX}fresh1`), { a: "" });
    overrideEnvironment({ TMPDIR: temporary });
    const { service } = await build();

    await service.exchange(exchange());

    expect(readdirSync(temporary).toSorted()).toStrictEqual([
      "another-tool-old123",
      `${PREFIX}fresh1`,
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
      service.exchange({ ...exchange(), requestFor: () => ({ toJSON }) }),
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
    const marker = `${"~".repeat(5000)}\nFATAL ERROR: heap\n----- Native stack trace -----\n 1: 0xdead\n`;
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
    expect(relayed.split("~").length + error.message.split("~").length).toBe(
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

  const OUT_OF_MEMORY =
    ": it probably ran out of memory; NODE_OPTIONS=--max-old-space-size=<megabytes> sets its heap";

  it.each([
    { memory: OUT_OF_MEMORY, signal: "SIGKILL" },
    { memory: OUT_OF_MEMORY, signal: "SIGABRT" },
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

  it.each(["before", "after"] as const)(
    "names the %s side when it fails, with its status and stderr",
    async (failing) => {
      expect.hasAssertions();

      const { service } = await build();
      const run = service.exchange(
        exchange((side) => (side === failing ? { status: 3 } : {})),
      );

      await expect(run).rejects.toThrow(SidesFailedError);
      await expect(run).rejects.toMatchObject({
        message: `❌ ${SIDE_NAMES[failing]} exited 3\n${failing} warned ${failing}.request.json`,
        name: "SidesFailedError",
      });
    },
  );

  it("reports a failed side's standard output when its standard error is empty", async () => {
    expect.hasAssertions();

    const { service } = await build();

    await expect(
      service.exchange(
        exchange((side) =>
          side === "before" ? { quiet: true, status: 4 } : {},
        ),
      ),
    ).rejects.toMatchObject({
      message: "❌ the side before the branch exited 4\nbefore printed",
    });
  });

  it("reports both sides when both fail", async () => {
    expect.hasAssertions();

    const { service } = await build();

    await expect(
      service.exchange(exchange(() => ({ status: 2 }))),
    ).rejects.toThrow(
      "❌ the side before the branch exited 2\nbefore warned before.request.json\n❌ the side after exited 2\nafter warned after.request.json",
    );
  });

  it("reports a command that never starts", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    vi.spyOn(execution, "executeAsync").mockResolvedValue({
      failure: { message: "spawn node ENOENT" },
      status: 1,
      stderr: "",
      stdout: "",
      timedOut: false,
    });

    await expect(service.exchange(exchange())).rejects.toThrow(
      "❌ the side before the branch exited 1: spawn node ENOENT",
    );
  });

  it("rejects only once the other side has ended", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const execute = execution.executeAsync.bind(execution);
    const started: Promise<ExecutionResult>[] = [];
    vi.spyOn(execution, "executeAsync").mockImplementation(async (...args) => {
      const result = execute(...args);
      started.push(result);

      return result;
    });
    const options = exchange((side, { root }) =>
      side === "before"
        ? { status: 1 }
        : {
            awaits: path.join(root, "release"),
            touch: path.join(root, "started"),
          },
    );
    const settled = vi.fn<() => void>();

    const run = service.exchange(options);
    void run.catch(settled);
    await started[0];
    // Lets any rejection the failed side alone would cause arrive.
    await setImmediate();

    expect(settled).not.toHaveBeenCalled();

    writeFileSync(path.join(options.branch.root, "release"), "");

    await expect(run).rejects.toThrow("❌ the side before the branch exited 1");
  });

  it("starts neither side when a callback throws", async () => {
    expect.hasAssertions();

    const { execution, service } = await build();
    const executed = vi.spyOn(execution, "executeAsync");

    await expect(
      service.exchange({
        ...exchange(),
        requestFor: (_, side) => {
          if (side === "before") {
            throw new Error("no request");
          }

          return { name: side };
        },
      }),
    ).rejects.toThrow("no request");
    expect(executed).not.toHaveBeenCalled();
  });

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
    overrideEnvironment({ NODE_OPTIONS: "--max-old-space-size=64" });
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

    expect(
      started.mock.calls[0]?.[0]
        .slice(1, -3)
        .filter((flag) => !flag.startsWith("--max-old-space-size")),
    ).toStrictEqual(expected);
  });

  describe("the heap of each side", () => {
    /** The flags each side is started with, on a machine of so much memory. */
    async function flagsOf(
      machine: { constrained: number; total: number },
      { flags = [], options = "" }: { flags?: string[]; options?: string } = {},
    ): Promise<string[] | undefined> {
      const { execution, service } = await build();
      const started = vi.spyOn(execution, "executeAsync").mockResolvedValue({
        status: 1,
        stderr: "",
        stdout: "",
        timedOut: false,
      });
      vi.spyOn(os, "totalmem").mockReturnValue(machine.total);
      vi.spyOn(process, "constrainedMemory").mockReturnValue(
        machine.constrained,
      );
      overrideEnvironment({ NODE_OPTIONS: options });
      process.execArgv = flags;

      await failureOf(service.exchange(exchange()));

      return started.mock.calls[0]?.[0].slice(1, -3);
    }

    it.each([
      {
        expected: "--max-old-space-size=4915",
        machine: { constrained: 0, total: 16 * 1024 ** 3 },
        title: "the machine's memory, with no limit on the process",
      },
      {
        expected: "--max-old-space-size=1228",
        machine: { constrained: 4 * 1024 ** 3, total: 64 * 1024 ** 3 },
        title: "a container's limit",
      },
      {
        expected: "--max-old-space-size=2457",
        machine: { constrained: 2 ** 63, total: 8 * 1024 ** 3 },
        title: "the machine's memory, under a limit above it",
      },
    ])("comes from $title", async ({ expected, machine }) => {
      await expect(flagsOf(machine)).resolves.toStrictEqual([expected]);
    });

    it.each([
      { options: "--max-old-space-size=9000" },
      { options: "--no-warnings --max_old_space_size 9000" },
      { options: "--max-old-space-size-percentage=50" },
      { options: "--max-heap-size=9000" },
    ])("is left to NODE_OPTIONS setting $options", async ({ options }) => {
      await expect(
        flagsOf({ constrained: 0, total: 1024 ** 3 }, { options }),
      ).resolves.toStrictEqual([]);
    });

    it("is left to a flag of this process", async () => {
      const flags = ["--max-old-space-size=9000"];

      await expect(
        flagsOf({ constrained: 0, total: 1024 ** 3 }, { flags }),
      ).resolves.toStrictEqual(flags);
    });
  });
});
