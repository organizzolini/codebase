import fs from "node:fs";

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
const EARLIER = succeeded(
  JSON.stringify([
    { body: `${MARKER}\nold`, id: 11, user: { login: "github-actions[bot]" } },
  ]),
);

describe(CommentComparisonService, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  /** Comments over a fake whose `nx run` writes `report` where `--output` says. */
  const comment = async (
    script: Record<string, Partial<ExecutionResult>> = {},
    {
      environment = {},
      report = "## Report\n",
      tool = "codometer",
    }: {
      environment?: Record<string, string | undefined>;
      /** Null for a comparison that writes no file. */
      report?: null | string;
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
      }

      if (command.join(" ").startsWith(LIST)) return succeeded("[]");
      if (command.join(" ") === DESCRIPTION) {
        return succeeded(JSON.stringify({ body: "Prose." }));
      }

      return {};
    });

    for (const [line, result] of Object.entries({
      [ARTIFACTS]: succeeded("null\n"),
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
        fake.calls.find(({ command }) => command[0] === "pnpm")?.command ?? [],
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
        "❌ unknown is no tool with a comparison to comment; name one of: codometer",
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

    const { bodies, commands, compared, outcome, output } = await comment({
      [ARTIFACTS]: succeeded("4242\n"),
      [DOWNLOAD]: succeeded(),
    });

    expect(compared).toStrictEqual([
      "pnpm",
      "exec",
      "nx",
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
      command[0] === "pnpm" ? failed("", 3) : succeeded("null"),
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

  it("fails when the comparison writes no report", async () => {
    expect.hasAssertions();

    await expect(comment({}, { report: null })).rejects.toThrow("ENOENT");
  });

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
