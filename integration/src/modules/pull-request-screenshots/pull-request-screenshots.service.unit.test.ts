import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { recordOptions, scriptLines } from "../../../testing/mocks";

import { PullRequestScreenshotsService } from "./pull-request-screenshots.service";

import type {
  ChangedFile,
  ScreenshotsMode,
  ScreenshotsOutcome,
} from "./pull-request-screenshots.types";
import type { ExecutionResult } from "@codebase/processes";

const PULL = "gh api repos/{owner}/{repo}/pulls/7";
const FILES =
  "gh api --paginate --slurp repos/{owner}/{repo}/pulls/7/files?per_page=100";
const COMPARE = "gh api repos/{owner}/{repo}/compare/base1...head1";
const TREE =
  'gh api repos/{owner}/{repo}/git/trees/merge1?recursive=1 --jq=[.tree[] | select(.type == "blob").path]';
const PATCH =
  "gh api --method=PATCH repos/{owner}/{repo}/pulls/7 --input=- --silent";
const FOLDER = "projects/sky/sky-web/documentation/screenshots";
const SOURCE = "projects/sky/sky-web/src/components/menu.tsx";
const TESTING = "## 🧪 Testing\n\n1. Run it\n\n## 🔗 Related\n\n- Closes #1\n";

/** Where one file lives on GitHub at one commit. */
const address = (sha: string, path: string): string =>
  `https://github.test/owner/repository/blob/${sha}/${path}?raw=true`;

/** One changed file, added unless said otherwise. */
const change = (filename: string, status = "added"): ChangedFile => ({
  filename,
  status,
});

/** The block of one view shown alone, under its name. */
const FOCUS_MENU_BLOCK = [
  "<!-- screenshots:start -->",
  "",
  "**Focus menu**",
  "",
  `![Focus menu](${address("head1", `${FOLDER}/focus-menu.jpg`)})`,
  "",
  "<!-- screenshots:end -->",
].join("\n");

describe(PullRequestScreenshotsService, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  /** Runs one mode against a scripted pull request, and what it wrote. */
  const synchronize = async (options: {
    readonly body?: null | string;
    readonly files?: readonly ChangedFile[];
    readonly mode?: ScreenshotsMode;
    readonly pullRequest?: string;
    readonly script?: Record<string, Partial<ExecutionResult>>;
    readonly tree?: readonly string[];
  }): Promise<{
    commands: readonly string[];
    outcome: ScreenshotsOutcome;
    written: string | undefined;
  }> => {
    vi.stubEnv("PULL_REQUEST", options.pullRequest ?? "7");

    const { fake, module } = await buildProcessesTestingModule(
      PullRequestScreenshotsService,
      {
        providers: [{ provide: ConfigService, useValue: new ConfigService() }],
      },
    );
    const subject = await module.resolve(PullRequestScreenshotsService);

    scriptLines(fake, {
      [COMPARE]: succeeded(
        JSON.stringify({ merge_base_commit: { sha: "fork1" } }),
      ),
      [FILES]: succeeded(JSON.stringify([options.files ?? []])),
      [PATCH]: succeeded(),
      [PULL]: succeeded(
        JSON.stringify({
          base: {
            repo: { html_url: "https://github.test/owner/repository" },
            sha: "base1",
          },
          body: options.body === undefined ? TESTING : options.body,
          head: { sha: "head1" },
          merge_commit_sha: "merge1",
        }),
      ),
      [TREE]: succeeded(
        JSON.stringify([
          "README.md",
          ...(options.tree ??
            (options.files ?? [])
              .filter((file) => file.status !== "removed")
              .map((file) => file.filename)),
        ]),
      ),
      ...options.script,
    });

    const recorded = recordOptions(fake);
    const outcome = subject.synchronize(options.mode ?? "write");
    const input = recorded.get(PATCH)?.input;

    return {
      commands: fake.commands,
      outcome,
      written:
        input === undefined
          ? undefined
          : (JSON.parse(input) as { body: string }).body,
    };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PullRequestScreenshotsService,
      { mocks: [ConfigService, ExecutionService] },
    );

    expect(instance).toBeInstanceOf(PullRequestScreenshotsService);
  });

  it("fails when the pull request is not named", async () => {
    expect.hasAssertions();

    const { commands, outcome } = await synchronize({ pullRequest: "" });

    expect(outcome.exitCode).toBe(1);
    expect(commands).toStrictEqual([]);
  });

  it("throws with the reason when GitHub cannot be read", async () => {
    expect.hasAssertions();

    await expect(
      synchronize({ script: { [PULL]: failed("HTTP 404") } }),
    ).rejects.toThrow("HTTP 404");
  });

  describe("write", () => {
    it("posts a new screenshot at the top of Testing, named from its file", async () => {
      expect.hasAssertions();

      const { outcome, written } = await synchronize({
        files: [change(`${FOLDER}/focus-menu.jpg`)],
      });

      expect(outcome.exitCode).toBe(0);
      expect(written).toBe(
        TESTING.replace("1. Run it", `${FOCUS_MENU_BLOCK}\n\n1. Run it`),
      );
    });

    it("puts a before and after pair side by side in one table", async () => {
      expect.hasAssertions();

      const { written } = await synchronize({
        files: [
          change(`${FOLDER}/focus-menu/focus-menu_after.jpg`),
          change(`${FOLDER}/focus-menu/focus-menu_before.jpg`),
        ],
      });

      expect(written).toContain(
        [
          "**Focus menu**",
          "",
          "| Before | After |",
          "| --- | --- |",
          `| ![Focus menu before](${address("head1", `${FOLDER}/focus-menu/focus-menu_before.jpg`)}) | ![Focus menu after](${address("head1", `${FOLDER}/focus-menu/focus-menu_after.jpg`)}) |`,
        ].join("\n"),
      );
    });

    it("takes the before of an overwritten screenshot from the merge base", async () => {
      expect.hasAssertions();

      const file = `${FOLDER}/focus-menu.gif`;
      const { written } = await synchronize({
        files: [change(file, "modified")],
      });

      expect(written).toContain(
        `| ![Focus menu before](${address("fork1", file)}) | ![Focus menu after](${address("head1", file)}) |`,
      );
    });

    it("shows an after with no before outside a table", async () => {
      expect.hasAssertions();

      const { written } = await synchronize({
        files: [change(`${FOLDER}/focus-menu/focus-menu_after.jpg`)],
      });

      expect(written).toContain("![Focus menu](");
      expect(written).not.toContain("| Before");
    });

    it("replaces an earlier block, whatever was done to it", async () => {
      expect.hasAssertions();

      const { written } = await synchronize({
        body: TESTING.replace(
          "1. Run it",
          "<!-- screenshots:start -->\n\n[Old](`` broken ``)\n\n<!-- screenshots:end -->\n\n1. Run it",
        ),
        files: [change(`${FOLDER}/focus-menu.jpg`)],
      });

      expect(written).toBe(
        TESTING.replace("1. Run it", `${FOCUS_MENU_BLOCK}\n\n1. Run it`),
      );
    });

    it("leaves markers quoted in the text alone", async () => {
      expect.hasAssertions();

      const quoted = `Posts between \`<!-- screenshots:start -->\` and its end.\n\n${TESTING}`;
      const { written } = await synchronize({
        body: quoted.replace("1. Run it", `${FOCUS_MENU_BLOCK}\n\n1. Run it`),
        files: [],
      });

      expect(written).toBe(quoted);
    });

    it("completes a pair when only one half changed", async () => {
      expect.hasAssertions();

      const after = `${FOLDER}/focus-menu/focus-menu_after.jpg`;
      const before = `${FOLDER}/focus-menu/focus-menu_before.jpg`;
      const { written } = await synchronize({
        files: [change(after, "modified")],
        tree: [after, before],
      });

      expect(written).toContain(address("head1", before));
      expect(written).toContain(address("head1", after));
      expect(written).toContain("| Before | After |");
    });

    it("removes the block once the pull request has no screenshots", async () => {
      expect.hasAssertions();

      const { written } = await synchronize({
        body: TESTING.replace("1. Run it", `${FOCUS_MENU_BLOCK}\n\n1. Run it`),
        files: [change(`${FOLDER}/focus-menu.jpg`, "removed")],
      });

      expect(written).toBe(TESTING);
    });

    it.each([
      { body: TESTING, files: [] },
      {
        body: TESTING.replace("1. Run it", `${FOCUS_MENU_BLOCK}\n\n1. Run it`),
        files: [change(`${FOLDER}/focus-menu.jpg`)],
      },
      { body: TESTING.replaceAll("\n", "\r\n"), files: [] },
      { body: null, files: [change(`${FOLDER}/focus-menu.jpg`)] },
    ])("writes nothing when there is nothing to change", async (options) => {
      expect.hasAssertions();

      const { outcome, written } = await synchronize(options);

      expect(outcome.exitCode).toBe(0);
      expect(written).toBeUndefined();
    });

    it("throws when GitHub refuses the edit", async () => {
      expect.hasAssertions();

      await expect(
        synchronize({
          files: [change(`${FOLDER}/focus-menu.jpg`)],
          script: { [PATCH]: failed("HTTP 403") },
        }),
      ).rejects.toThrow("HTTP 403");
    });
  });

  describe("check", () => {
    const posted = TESTING.replace(
      "1. Run it",
      `${FOCUS_MENU_BLOCK}\n\n1. Run it`,
    );

    it("passes a web change whose screenshot is posted, and writes nothing", async () => {
      expect.hasAssertions();

      const { outcome, written } = await synchronize({
        body: posted.replaceAll("\n", "\r\n"),
        files: [change(SOURCE), change(`${FOLDER}/focus-menu.jpg`)],
        mode: "check",
      });

      expect(outcome.lines).toStrictEqual([
        "✅ Pull request shows its 1 screenshot",
      ]);
      expect(outcome.exitCode).toBe(0);
      expect(written).toBeUndefined();
    });

    it("fails when a screenshot is not posted", async () => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [change(`${FOLDER}/focus-menu.jpg`)],
        mode: "check",
      });

      expect(outcome.exitCode).toBe(1);
      expect(outcome.lines.join("\n")).toContain(
        "integration:pull-request-screenshots:write",
      );
    });

    it.each([SOURCE, "projects/sky-web/public/icon.svg"])(
      "fails a web change with no screenshot: %s",
      async (file) => {
        expect.hasAssertions();

        const { outcome } = await synchronize({
          files: [
            change(file, "modified"),
            change("projects/sea/sea-web/documentation/screenshots/menu.jpg"),
          ],
          mode: "check",
        });

        expect(outcome.exitCode).toBe(1);
        expect(outcome.lines.join("\n")).toContain(
          "sky-web changed with no screenshot",
        );
      },
    );

    it.each([
      "projects/sky/sky-web/src/components/menu.unit.test.tsx",
      "projects/sky/sky-web/src/graphql/generated/operations.ts",
      "projects/sky/sky-web/src/routeTree.gen.ts",
      "projects/sky/sky-web/README.md",
      "projects/sky/sky-web/package.json",
      "projects/sky/sky-api/src/main.ts",
    ])("asks for no screenshot of %s", async (file) => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [change(file)],
        mode: "check",
      });

      expect(outcome).toStrictEqual({
        exitCode: 0,
        lines: ["✅ Pull request needs no screenshots"],
      });
    });

    it.each([
      "menu.png",
      "Focus Menu.jpg",
      "focus_menu.jpg",
      "menu.jpeg",
      "menu-after.jpg",
      "one/two/menu.jpg",
      "README.md",
    ])("fails %s, though the pull request never touched it", async (name) => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [],
        mode: "check",
        tree: [`${FOLDER}/${name}`],
      });

      expect(outcome.exitCode).toBe(1);
      expect(outcome.lines.join("\n")).toContain(
        `${FOLDER}/${name} does not fit`,
      );
    });

    it("accepts single views, afters alone, pairs, and one level of folders", async () => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [],
        mode: "check",
        tree: [
          `${FOLDER}/menu.jpg`,
          `${FOLDER}/playback.gif`,
          `${FOLDER}/sky/sky_after.jpg`,
          `${FOLDER}/sky/sky_before.jpg`,
          `${FOLDER}/layouts/month.jpg`,
          `${FOLDER}/layouts/week_after.gif`,
        ],
      });

      expect(outcome.exitCode).toBe(0);
    });

    it("fails a web change whose only screenshot was renamed", async () => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [change(SOURCE), change(`${FOLDER}/focus-menu.jpg`, "renamed")],
        mode: "check",
      });

      expect(outcome.lines.join("\n")).toContain(
        "sky-web changed with no screenshot",
      );
    });

    it("fails two files that claim the same view", async () => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [
          change(`${FOLDER}/focus-menu.gif`),
          change(`${FOLDER}/focus-menu_after.jpg`),
        ],
        mode: "check",
      });

      expect(outcome.exitCode).toBe(1);
      expect(outcome.lines.join("\n")).toContain("more than one file");
    });

    it("fails a before with no after", async () => {
      expect.hasAssertions();

      const { outcome } = await synchronize({
        files: [change(`${FOLDER}/focus-menu_before.jpg`)],
        mode: "check",
      });

      expect(outcome.exitCode).toBe(1);
      expect(outcome.lines.join("\n")).toContain("focus-menu_after beside it");
    });
  });
});
