import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ExecutionService,
  GithubService,
  NxService,
} from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { CommentComparisonService } from "./comment-comparison.service";
import { DescriptionSectionService } from "./modules/description-section/description-section.service";

import type { CommentComparisonOutcome } from "./comment-comparison.types";
import type { ExecutionResult } from "@codebase/processes";

/** How the installed Nx is started. */
const NX = [
  process.execPath,
  path.join(
    path.dirname(createRequire(import.meta.url).resolve("nx/package.json")),
    "dist/bin/nx.js",
  ),
];
const MERGE = "git rev-parse --verify --quiet HEAD^2";
const ARTIFACTS =
  'gh api repos/owner/repository/actions/artifacts?name=codometer-reports-main&per_page=30 --jq=[.artifacts[] | select(.expired == false and .workflow_run.head_branch == "main")][0].workflow_run.id';
const DOWNLOAD =
  "gh run download 4242 --name=codometer-reports-main --dir=codometer-baseline";
const LIST =
  "gh api repos/{owner}/{repo}/issues/7/comments?per_page=100&page=1";
const POST =
  "gh api --method POST repos/{owner}/{repo}/issues/7/comments --input -";
const PATCH =
  "gh api --method PATCH repos/{owner}/{repo}/issues/comments/11 --input -";
const DESCRIPTION = "gh api repos/{owner}/{repo}/pulls/7";
const MARKER = "<!-- codometer-compare -->";
const RUN = "https://github.test/owner/repository/actions/runs/4242";
const UNCHANGED =
  "✅ This pull request no longer changes anything codometer measures.";
const NO_BASELINE =
  "⚠️ Sizes were not compared: `main` has no codometer baseline yet.";
const NOT_FETCHED =
  "⚠️ Sizes were not compared: `main`'s codometer baseline could not be fetched.";
const BUILD_FAILED =
  "⚠️ Sizes may not all have been compared: this comparison's build failed.";
const NOTHING_ELSE = "✅ Nothing else codometer measures changed.";
const EARLIER = succeeded(
  JSON.stringify([
    { body: `${MARKER}\nold`, id: 11, user: { login: "github-actions[bot]" } },
  ]),
);

describe(CommentComparisonService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  /** Comments over a fake whose `nx run` writes `report` where `--output` says. */
  const comment = async (
    script: Record<string, Partial<ExecutionResult>> = {},
    {
      environment = {},
      report = "## Report\n",
      status = 0,
      tool = "codometer",
    }: {
      environment?: Record<string, string | undefined>;
      /** Null for a comparison that writes no file. */
      report?: null | string;
      /** What the comparison exits with. */
      status?: number;
      tool?: string;
    } = {},
  ): Promise<{
    bodies: string[];
    commands: string[];
    compared: readonly string[];
    outcome: CommentComparisonOutcome;
    output: string;
  }> => {
    const temporary = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    const values = {
      GITHUB_REPOSITORY: "owner/repository",
      GITHUB_SERVER_URL: "https://github.test",
      PULL_REQUEST: "7",
      RUNNER_TEMP: temporary,
      ...environment,
    };

    for (const [name, value] of Object.entries(values)) {
      vi.stubEnv(name, value);
    }

    const { fake, module } = await buildProcessesTestingModule(
      CommentComparisonService,
      {
        providers: [
          DescriptionSectionService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const service = await module.resolve(CommentComparisonService);
    let output = "";

    fake.execution.respond((command) => {
      const flag = command.find((word) => word.startsWith("--output="));

      if (flag !== undefined) {
        output = flag.slice("--output=".length);

        if (report !== null) {
          fs.writeFileSync(output, report);
        }

        return status === 0 ? {} : failed("", status);
      }

      if (command.join(" ").startsWith(LIST)) return succeeded("[]");
      if (command.join(" ") === DESCRIPTION) {
        return succeeded(JSON.stringify({ body: "Prose." }));
      }

      return {};
    });

    for (const [line, result] of Object.entries({
      [ARTIFACTS]: succeeded("4242\n"),
      [DOWNLOAD]: succeeded(),
      ...script,
    })) {
      fake.script([line], result);
    }

    const outcome = service.comment(tool);

    return {
      bodies: fake.calls
        .filter(({ command }) => command.includes("--input"))
        .map(
          ({ options }) =>
            (JSON.parse(String(options?.input)) as { body: string }).body,
        ),
      commands: fake.commands,
      compared:
        fake.calls.find(({ command }) => command[0] === process.execPath)
          ?.command ?? [],
      outcome,
      output,
    };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CommentComparisonService, {
      mocks: [
        ConfigService,
        DescriptionSectionService,
        ExecutionService,
        GithubService,
        NxService,
      ],
    });

    expect(instance).toBeInstanceOf(CommentComparisonService);
  });

  it("fails on an unknown tool, naming the known ones", async () => {
    expect.hasAssertions();

    const { commands, outcome } = await comment({}, { tool: "unknown" });

    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: [
        "❌ unknown is no tool with a comparison to comment; name one of: codometer, callidescope, codependix, coinagerie, normalization",
      ],
    });
    expect(commands).toStrictEqual([]);
  });

  it.each(["", undefined])(
    "measures nothing without a pull request: %j",
    async (value) => {
      expect.hasAssertions();

      const { commands, outcome } = await comment(
        {},
        { environment: { PULL_REQUEST: value } },
      );

      expect(outcome).toStrictEqual({
        exitCode: 0,
        lines: ["ℹ️ No pull request, so there is nothing to compare."],
      });
      expect(commands).toStrictEqual([]);
    },
  );

  it.each(["7;id", "$(id)", "-7"])(
    "refuses a pull request number that is not digits: %s",
    async (value) => {
      expect.hasAssertions();

      const { commands, outcome } = await comment(
        {},
        { environment: { PULL_REQUEST: value } },
      );

      expect(outcome).toStrictEqual({
        exitCode: 1,
        lines: ["❌ PULL_REQUEST must be a number"],
      });
      expect(commands).toStrictEqual([]);
    },
  );

  it("refuses a HEAD that is no merge", async () => {
    expect.hasAssertions();

    const { commands, outcome } = await comment({ [MERGE]: failed("", 1) });

    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines).toStrictEqual([
      "❌ HEAD is not a merge commit, so its first parent is not the base to compare the pull request with",
    ]);
    expect(commands).toStrictEqual([MERGE]);
  });

  it("compares with the base and the baseline, and posts a comment", async () => {
    expect.hasAssertions();

    const { bodies, commands, compared, outcome, output } = await comment();

    expect(compared).toStrictEqual([
      ...NX,
      "run",
      "configuration:codometer-compare",
      "--base=HEAD^1",
      "--head=HEAD",
      `--output=${output}`,
      "--baseline=codometer-baseline",
      `--baselineUrl=${RUN}`,
      "--pullRequestUrl=https://github.test/owner/repository/pull/7",
      `--maximumCharacters=${String(65_536 - MARKER.length - 1)}`,
    ]);
    expect(bodies).toStrictEqual([`${MARKER}\n## Report`]);
    expect(commands).toContain(POST);
    expect(outcome).toStrictEqual({
      exitCode: 0,
      lines: [
        `📥 Comparing against the codometer baseline of ${RUN}`,
        "💬 Commented the codometer comparison on pull request 7.",
      ],
    });
  });

  it("updates its earlier comment", async () => {
    expect.hasAssertions();

    const { bodies, commands } = await comment({ [LIST]: EARLIER });

    expect(commands).toContain(PATCH);
    expect(commands).not.toContain(POST);
    expect(bodies).toStrictEqual([`${MARKER}\n## Report`]);
  });

  it("links a run on github.com when no server is named", async () => {
    expect.hasAssertions();

    const { compared } = await comment(
      {},
      { environment: { GITHUB_SERVER_URL: undefined } },
    );

    expect(compared).toContain(
      "--pullRequestUrl=https://github.com/owner/repository/pull/7",
    );
  });

  it("posts no comment when nothing changed and there is none", async () => {
    expect.hasAssertions();

    const { bodies, outcome } = await comment({}, { report: "" });

    expect(bodies).toStrictEqual([]);
    expect(outcome.exitCode).toBe(0);
    expect(outcome.lines.at(-1)).toBe(
      "ℹ️ Nothing codometer measures changed, so there is no comment.",
    );
  });

  it("says in an earlier comment that nothing changes any more", async () => {
    expect.hasAssertions();

    const { bodies, commands } = await comment(
      { [LIST]: EARLIER },
      { report: "" },
    );

    expect(commands).toContain(PATCH);
    expect(bodies).toStrictEqual([`${MARKER}\n${UNCHANGED}`]);
  });

  it("shortens a report that is still over the limit", async () => {
    expect.hasAssertions();

    const { bodies } = await comment(
      {},
      { report: "line of report\n".repeat(5000) },
    );
    const [body = ""] = bodies;

    expect(body.length).toBeLessThanOrEqual(65_536);
    expect(body.length).toBeGreaterThan(65_000);
    expect(body).toMatch(
      /line of report\n\n_The rest is left out, because the report is too long\._$/u,
    );
  });

  it.each([403, 404])(
    "only warns, and prints the report, when the write is refused with %i",
    async (status) => {
      expect.hasAssertions();

      const reason = `gh: refused (HTTP ${String(status)})`;
      const { outcome } = await comment({ [POST]: failed(reason, 1) });

      expect(outcome.exitCode).toBe(0);
      expect(outcome.lines).toContain(
        `::warning::Could not comment on the pull request: ❌ gh api issues comments exited 1: ${reason}`,
      );
      expect(outcome.lines.at(-1)).toBe("## Report");
    },
  );

  it.each([403, 404])(
    "only warns when listing the comments is refused with %i",
    async (status) => {
      expect.hasAssertions();

      const reason = `gh: refused (HTTP ${String(status)})`;

      for (const report of ["## Report", ""]) {
        const { bodies, outcome } = await comment(
          { [LIST]: failed(reason, 1) },
          { report },
        );

        expect(bodies).toStrictEqual([]);
        expect(outcome.exitCode).toBe(0);
        expect(outcome.lines.join("\n")).toContain("::warning::");
      }
    },
  );

  it.each([
    [LIST, "gh: (HTTP 500)"],
    [POST, "gh: (HTTP 500)"],
    [LIST, "gh: API rate limit exceeded (HTTP 403)"],
    [POST, "gh: API rate limit exceeded (HTTP 403)"],
  ])("fails on any other failure of %s: %s", async (line, reason) => {
    expect.hasAssertions();

    const { outcome } = await comment({ [line]: failed(reason, 1) });

    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines.join("\n")).toContain(
      `❌ gh api issues comments exited 1: ${reason}`,
    );
  });

  it("fails when removing the old section does, after commenting", async () => {
    expect.hasAssertions();

    const { bodies, outcome } = await comment({
      [DESCRIPTION]: failed("gh: boom (HTTP 500)", 1),
    });

    expect(bodies).toStrictEqual([`${MARKER}\n## Report`]);
    expect(outcome.exitCode).toBe(1);
    expect(outcome.lines.at(-1)).toBe(
      "❌ Removing the old codometer section from the description failed: gh: boom (HTTP 500)",
    );
  });

  it("fails when the comparison does", async () => {
    expect.hasAssertions();

    const temporary = createTemporaryDirectory("failing", TEMPORARY_ROOT);
    const { fake, module } = await buildProcessesTestingModule(
      CommentComparisonService,
      {
        providers: [
          DescriptionSectionService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const service = await module.resolve(CommentComparisonService);

    vi.stubEnv("PULL_REQUEST", "7");
    vi.stubEnv("RUNNER_TEMP", temporary);
    fake.execution.respond((command) =>
      command[0] === process.execPath ? failed("", 3) : succeeded("null"),
    );

    expect(service.comment("codometer")).toStrictEqual({
      exitCode: 3,
      lines: [
        "ℹ️ No codometer baseline from main to compare against yet.",
        "❌ Comparing codometer failed",
      ],
    });
    expect(fake.commands.join("\n")).not.toContain("issues");
  });

  it("comments what a failed comparison still found, and fails", async () => {
    expect.hasAssertions();

    const { bodies, commands, outcome } = await comment(
      {},
      { report: "## Partly\n", status: 1, tool: "normalization" },
    );

    expect(bodies).toStrictEqual(["<!-- normalization-compare -->\n## Partly"]);
    expect(commands).toContain(POST);
    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: [
        "💬 Commented the normalization comparison on pull request 7.",
        "❌ Comparing normalization failed",
      ],
    });
  });

  it("fails when the comparison writes no report", async () => {
    expect.hasAssertions();

    await expect(comment({}, { report: null })).rejects.toThrow("ENOENT");
  });

  it.each([
    ["none is stored", { [ARTIFACTS]: succeeded("null\n") }, NO_BASELINE],
    [
      "it cannot be listed",
      { [ARTIFACTS]: failed("no token", 1) },
      NOT_FETCHED,
    ],
    ["it cannot be downloaded", { [DOWNLOAD]: failed("gone", 1) }, NOT_FETCHED],
  ])(
    "says under the report that sizes were not compared when %s",
    async (_, script, note) => {
      expect.hasAssertions();

      const { bodies, compared } = await comment(script);

      expect(bodies).toStrictEqual([`${MARKER}\n## Report\n\n${note}`]);
      expect(compared).toContain(
        `--maximumCharacters=${String(65_536 - MARKER.length - 1 - note.length - 2)}`,
      );
    },
  );

  it.each(["failure", "cancelled"])(
    "says under the report that the build ended in %s",
    async (outcome) => {
      expect.hasAssertions();

      const { bodies } = await comment(
        {},
        { environment: { COMPARISON_BUILD_OUTCOME: outcome } },
      );

      expect(bodies).toStrictEqual([`${MARKER}\n## Report\n\n${BUILD_FAILED}`]);
    },
  );

  it.each(["success", "skipped", "", undefined])(
    "says nothing of a build that ended in %j",
    async (outcome) => {
      expect.hasAssertions();

      const { bodies } = await comment(
        {},
        { environment: { COMPARISON_BUILD_OUTCOME: outcome } },
      );

      expect(bodies).toStrictEqual([`${MARKER}\n## Report`]);
    },
  );

  it("gives the missing baseline as the reason when the build failed too", async () => {
    expect.hasAssertions();

    const { bodies } = await comment(
      { [ARTIFACTS]: succeeded("null\n") },
      { environment: { COMPARISON_BUILD_OUTCOME: "failure" } },
    );

    expect(bodies).toStrictEqual([`${MARKER}\n## Report\n\n${NO_BASELINE}`]);
  });

  it("refuses a build outcome no step ends in", async () => {
    expect.hasAssertions();

    const { commands, outcome } = await comment(
      {},
      { environment: { COMPARISON_BUILD_OUTCOME: "$(id)" } },
    );

    expect(outcome).toStrictEqual({
      exitCode: 1,
      lines: [
        "❌ COMPARISON_BUILD_OUTCOME must be a step's outcome: success, failure, cancelled or skipped",
      ],
    });
    expect(commands).toStrictEqual([]);
  });

  it.each([
    [{ [ARTIFACTS]: succeeded("null\n") }, {}, NO_BASELINE],
    [{}, { COMPARISON_BUILD_OUTCOME: "failure" }, BUILD_FAILED],
  ])(
    "claims no lack of change in an earlier comment when sizes were not compared: %#",
    async (script, environment, note) => {
      expect.hasAssertions();

      const { bodies } = await comment(
        { [LIST]: EARLIER, ...script },
        { environment, report: "" },
      );

      expect(bodies).toStrictEqual([`${MARKER}\n${NOTHING_ELSE}\n\n${note}`]);
    },
  );

  it("posts no comment for an empty report when sizes were not compared", async () => {
    expect.hasAssertions();

    const { bodies, outcome } = await comment(
      { [ARTIFACTS]: succeeded("null\n") },
      { report: "" },
    );

    expect(bodies).toStrictEqual([]);
    expect(outcome.lines.at(-1)).toBe(
      `ℹ️ No comment, as the codometer report is empty. ${NO_BASELINE}`,
    );
  });

  it("counts the line toward the limit of a shortened report", async () => {
    expect.hasAssertions();

    const { bodies } = await comment(
      { [ARTIFACTS]: succeeded("null\n") },
      { report: "line of report\n".repeat(5000) },
    );
    const [body = ""] = bodies;

    expect(body.length).toBeLessThanOrEqual(65_536);
    expect(body.length).toBeGreaterThan(65_000);
    expect(body.endsWith(`too long._\n\n${NO_BASELINE}`)).toBe(true);
  });

  it.each(["callidescope", "codependix", "coinagerie"])(
    "asks %s only to fit, with no baseline, links or old section",
    async (tool) => {
      expect.hasAssertions();

      const { bodies, commands, compared, output } = await comment(
        {},
        {
          environment: { COMPARISON_BUILD_OUTCOME: "failure" },
          tool,
        },
      );
      const marker = `<!-- ${tool}-compare -->`;

      expect(compared).toStrictEqual([
        ...NX,
        "run",
        `configuration:${tool}-compare`,
        "--base=HEAD^1",
        "--head=HEAD",
        `--output=${output}`,
        `--maximumCharacters=${String(65_536 - marker.length - 1)}`,
      ]);
      expect(bodies).toStrictEqual([`${marker}\n## Report`]);
      expect(commands.join("\n")).not.toContain("artifacts");
      expect(commands).not.toContain(DESCRIPTION);
    },
  );

  it.each([
    [{ [ARTIFACTS]: failed("no token", 1) }, "no token"],
    [
      { [ARTIFACTS]: succeeded("4242"), [DOWNLOAD]: failed("expired", 1) },
      "expired",
    ],
  ])(
    "goes on without a baseline it cannot fetch: %#",
    async (script, reason) => {
      expect.hasAssertions();

      const { compared, outcome } = await comment(script);

      expect(outcome.lines[0]).toBe(
        `::warning::Reporting without a codometer baseline: ${reason}`,
      );
      expect(compared.join(" ")).not.toContain("--baseline");
      expect(outcome.exitCode).toBe(0);
    },
  );

  it("removes the old section from the description", async () => {
    expect.hasAssertions();

    const { bodies, outcome } = await comment({
      [DESCRIPTION]: succeeded(
        JSON.stringify({
          body: "Prose.\n\n<!-- codometer-changes:start -->\nold\n<!-- codometer-changes:end -->",
        }),
      ),
    });

    expect(bodies).toStrictEqual([`${MARKER}\n## Report`, "Prose."]);
    expect(outcome.lines.at(-1)).toBe(
      "🧹 Removed the old codometer section from the description.",
    );
  });
});
