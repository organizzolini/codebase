import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { GithubService } from "./github.service";

import type { Command } from "../execution/execution.types";

const AUTHOR = "github-actions[bot]";
const MARKER = "<!-- tool -->";
const PATH = "repos/{owner}/{repo}/issues";
const FOUND = { author: AUTHOR, marker: MARKER, pullRequest: 5 };
const CREATE: Command = [
  "gh",
  "api",
  "--method",
  "POST",
  `${PATH}/5/comments`,
  "--input",
  "-",
];

/** A service whose listing answers each page with the given comments. */
async function buildListing(
  ...pages: object[][]
): ReturnType<typeof buildProcessesTestingModule<GithubService>> {
  const built = await buildProcessesTestingModule(GithubService);

  for (const [index, page] of pages.entries()) {
    built.fake.script(list(index + 1), { stdout: JSON.stringify(page) });
  }

  return built;
}

/** One comment as GitHub answers it. */
function comment(id: number, body = `${MARKER}\nold`, login = AUTHOR): object {
  return { body, id, user: { login } };
}

/** A full page of comments that match nothing. */
function fullPage(): object[] {
  return Array.from({ length: 100 }, (_, index) => comment(index, "unrelated"));
}

/** The command that reads one page of the pull request's comments. */
function list(page: number): Command {
  return ["gh", "api", `${PATH}/5/comments?per_page=100&page=${String(page)}`];
}

describe(GithubService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GithubService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(GithubService);
  });

  describe("downloadRunArtifact", () => {
    it("downloads the named artifact into the directory", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      instance.downloadRunArtifact("42", "baseline", "dist/out");

      expect(fake.commands).toStrictEqual([
        "gh run download 42 --name=baseline --dir=dist/out",
      ]);
    });
  });

  describe("findComment", () => {
    it("finds the author's comment that starts with the marker", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildListing([comment(7)]);

      expect(instance.findComment(FOUND)).toBe(7);
      expect(fake.calls).toStrictEqual([
        { command: list(1), options: undefined },
      ]);
    });

    it("ignores a quoted marker, another author and a missing user or body", async () => {
      expect.hasAssertions();

      const { instance } = await buildListing([
        comment(1, `> ${MARKER}\nquoted`),
        comment(2, `${MARKER}\ncopied`, "someone"),
        { body: MARKER, id: 3, user: null },
        { id: 4, user: { login: AUTHOR } },
      ]);

      expect(instance.findComment(FOUND)).toBeUndefined();
    });

    it.each([
      ["oldest first", [8, 9]],
      ["newest first", [9, 8]],
    ])("takes the oldest of several matches listed %s", async (_, ids) => {
      expect.hasAssertions();

      const { instance } = await buildListing(ids.map((id) => comment(id)));

      expect(instance.findComment(FOUND)).toBe(8);
    });

    it("reads on to the next page and stops at the match", async () => {
      expect.hasAssertions();

      const second = [...fullPage().slice(1), comment(200)];
      const { fake, instance } = await buildListing(fullPage(), second);

      expect(instance.findComment(FOUND)).toBe(200);
      expect(fake.calls.map((call) => call.command)).toStrictEqual([
        list(1),
        list(2),
      ]);
    });

    it("reads past exactly 100 comments with no match", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildListing(fullPage(), []);

      expect(instance.findComment(FOUND)).toBeUndefined();
      expect(fake.calls.map((call) => call.command)).toStrictEqual([
        list(1),
        list(2),
      ]);
    });
  });

  describe("upsertComment", () => {
    const write = { ...FOUND, body: "new" };
    const input = JSON.stringify({ body: `${MARKER}\nnew` });

    it("creates the comment, with the body on standard input", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildListing([]);
      const service: GithubService = instance;

      service.upsertComment(write);

      expect(fake.calls).toStrictEqual([
        { command: list(1), options: undefined },
        { command: CREATE, options: { input } },
      ]);
    });

    it("updates the comment it finds", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildListing([comment(7)]);

      instance.upsertComment(write);

      expect(fake.calls).toStrictEqual([
        { command: list(1), options: undefined },
        {
          command: [
            "gh",
            "api",
            "--method",
            "PATCH",
            `${PATH}/comments/7`,
            "--input",
            "-",
          ],
          options: { input },
        },
      ]);
    });

    it("returns a failed write", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildListing([]);

      fake.script(CREATE, { status: 1, stderr: "HTTP 403" });

      expect(instance.upsertComment(write)).toMatchObject({
        status: 1,
        stderr: "HTTP 403",
      });
    });

    it.each([
      ["fails", { status: 1, stderr: "HTTP 502" }, "exited 1: HTTP 502"],
      ["prints no JSON", { stdout: "<html>" }, "JSON"],
      [
        "prints another shape",
        { stdout: '{"message":"no"}' },
        "expected array",
      ],
    ])("writes nothing when the listing %s", async (_, result, message) => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      fake.script(list(1), result);

      expect(() => instance.upsertComment(write)).toThrow(message);
      expect(fake.calls).toHaveLength(1);
    });
  });
});
