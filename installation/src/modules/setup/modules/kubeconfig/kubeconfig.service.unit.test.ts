import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../testing/environment";
import { createFakeMachine } from "../../../../../testing/fake-machine";
import { captureReport } from "../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../testing/temporary-workspace";

import { KubeconfigService } from "./kubeconfig.service";

import type { FakeMachine } from "../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../testing/temporary-workspace";

const LIST_LINE = "linode-cli lke clusters-list --json";
const VIEW_LINE = "linode-cli lke kubeconfig-view 77 --json";

const CLUSTERS = JSON.stringify([
  { id: 1, label: "other" },
  { id: 77, label: "organizzolini" },
]);

const KUBECONFIG_TEXT = "apiVersion: v1\nkind: Config\n";

const VIEW_RESPONSE = JSON.stringify([
  { kubeconfig: Buffer.from(KUBECONFIG_TEXT).toString("base64") },
]);

describe(KubeconfigService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(KubeconfigService, {
      mocks: [LocatorService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(KubeconfigService);
  });

  describe("download", () => {
    let workspace: TemporaryWorkspace;
    let report: string[];
    let file: string;

    /** Builds the service over a fake machine. */
    const build = async (
      machine: FakeMachine,
    ): Promise<{ commands: string[]; subject: KubeconfigService }> => {
      const { commands, providers } = createFakeMachine(machine);
      const { module } = await buildTestingModule(KubeconfigService, {
        providers: [...providers],
      });

      return { commands, subject: await module.resolve(KubeconfigService) };
    };

    beforeEach(() => {
      workspace = createTemporaryWorkspace();
      enterWorkspace(workspace);
      report = captureReport();
      file = path.join(workspace.root, ".kube/config");
    });

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllEnvs();
      workspace.remove();
    });

    it("finds the cluster by label and keeps its kubeconfig in a private file", async () => {
      const { commands, subject } = await build({
        installed: ["linode-cli"],
        responses: {
          [LIST_LINE]: { stdout: CLUSTERS },
          [VIEW_LINE]: { stdout: VIEW_RESPONSE },
        },
      });

      subject.writeKubeconfig();

      expect(commands).toStrictEqual([LIST_LINE, VIEW_LINE]);
      expect(fs.readFileSync(file, "utf8")).toBe(KUBECONFIG_TEXT);
      expect(fs.statSync(file).mode.toString(8).slice(-3)).toBe("600");
      expect(report.join("\n")).not.toContain("apiVersion");
    });

    it("leaves an existing kubeconfig alone", async () => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, "kept\n");

      const { commands, subject } = await build({ installed: ["linode-cli"] });

      subject.writeKubeconfig();

      expect(commands).toStrictEqual([]);
      expect(fs.readFileSync(file, "utf8")).toBe("kept\n");
      expect(report.join("\n")).toContain("already");
    });

    it("skips with a hint when linode-cli is not installed", async () => {
      const { commands, subject } = await build({});

      subject.writeKubeconfig();

      expect(commands).toStrictEqual([]);
      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("linode-cli");
    });

    it("skips when linode-cli cannot list clusters", async () => {
      const { subject } = await build({
        installed: ["linode-cli"],
        responses: { [LIST_LINE]: { status: 1, stderr: "Not authorized" } },
      });

      subject.writeKubeconfig();

      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("Not authorized");
    });

    it("skips when no cluster has the label", async () => {
      const { subject } = await build({
        installed: ["linode-cli"],
        responses: {
          [LIST_LINE]: { stdout: JSON.stringify([{ id: 1, label: "other" }]) },
        },
      });

      subject.writeKubeconfig();

      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("no cluster");
    });

    it("skips when linode-cli prints something that is not a kubeconfig", async () => {
      const { subject } = await build({
        installed: ["linode-cli"],
        responses: {
          [LIST_LINE]: { stdout: CLUSTERS },
          [VIEW_LINE]: { stdout: "not json" },
        },
      });

      subject.writeKubeconfig();

      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("not a kubeconfig");
    });

    const GIVEN_TEXT =
      "apiVersion: v1\nkind: Config\nclusters:\n- name: c\nusers:\n- name: u\n  user:\n    token: hidden-token\n";
    const GIVEN = Buffer.from(GIVEN_TEXT).toString("base64");

    /** Runs the command with the variable holding `value`. */
    const downloadGiven = async (value: string): Promise<string[]> => {
      vi.stubEnv("CLUSTER_READER_KUBECONFIG", value);
      const { commands, subject } = await build({ installed: ["linode-cli"] });

      subject.writeKubeconfig();

      return commands;
    };

    /** The permission bits of a path, in octal. */
    const modeOf = (target: string): string =>
      fs.statSync(target).mode.toString(8).slice(-3);

    /** Puts a kubeconfig in place, readable by everyone. */
    const writeExisting = (text: string): void => {
      fs.mkdirSync(path.dirname(file), { mode: 0o755, recursive: true });
      fs.writeFileSync(file, text);
      fs.chmodSync(file, 0o644);
    };

    it("writes the kubeconfig the variable holds without asking linode-cli", async () => {
      const commands = await downloadGiven(GIVEN);

      expect(commands).toStrictEqual([]);
      expect(fs.readFileSync(file, "utf8")).toBe(GIVEN_TEXT);
      expect(modeOf(file)).toBe("600");
      expect(modeOf(path.dirname(file))).toBe("700");
      expect(report.join("\n")).not.toContain("hidden-token");
      expect(report.join("\n")).not.toContain(GIVEN);
    });

    it("accepts base64 wrapped over lines with a trailing newline", async () => {
      await downloadGiven(`${GIVEN.replaceAll(/(.{20})/gu, "$1\n")}\n`);

      expect(fs.readFileSync(file, "utf8")).toBe(GIVEN_TEXT);
    });

    it("replaces a different kubeconfig by renaming a private file over it", async () => {
      writeExisting("old\n");
      const link = path.join(workspace.root, "link");
      fs.linkSync(file, link);

      await downloadGiven(GIVEN);

      expect(fs.readFileSync(file, "utf8")).toBe(GIVEN_TEXT);
      // The old file was never written to, so no reader saw it change.
      expect(fs.readFileSync(link, "utf8")).toBe("old\n");
      expect(modeOf(file)).toBe("600");
      expect(modeOf(path.dirname(file))).toBe("700");
      expect(fs.readdirSync(path.dirname(file))).toStrictEqual(["config"]);
    });

    it("leaves the same contents alone and makes them private", async () => {
      writeExisting(GIVEN_TEXT);
      const link = path.join(workspace.root, "link");
      fs.linkSync(file, link);

      await downloadGiven(GIVEN);

      expect(modeOf(file)).toBe("600");
      expect(modeOf(path.dirname(file))).toBe("700");
      // Still one file under both names: nothing replaced it.
      fs.writeFileSync(link, "touched\n");
      expect(fs.readFileSync(file, "utf8")).toBe("touched\n");
    });

    it.each([
      ["not base64", "hidden-token, not base64!"],
      ["not YAML", Buffer.from('a: "hidden-token').toString("base64")],
      [
        "YAML without clusters and users",
        Buffer.from("token: hidden-token\n").toString("base64"),
      ],
      [
        "clusters that hold no object",
        Buffer.from("clusters: [null]\nusers: [{}]\n# hidden\n").toString(
          "base64",
        ),
      ],
      [
        "users that hold no object",
        Buffer.from("clusters: [{}]\nusers: [1]\n# hidden\n").toString(
          "base64",
        ),
      ],
    ])("writes nothing when the variable is %s", async (_case, value) => {
      writeExisting("old\n");

      const commands = await downloadGiven(value);

      expect(commands).toStrictEqual([]);
      expect(fs.readFileSync(file, "utf8")).toBe("old\n");
      expect(report).toStrictEqual([
        expect.stringContaining("CLUSTER_READER_KUBECONFIG"),
        `⚠️  The old ${file} is still there, and is what gets used.`,
      ]);
      expect(report.join("")).not.toContain("\n");
      expect(report.join("")).not.toContain("hidden");
      expect(report.join("")).not.toContain(value);
    });

    it("keeps the parser's warnings, which quote the value, to itself", async () => {
      expect.hasAssertions();

      const warn = vi.spyOn(process, "emitWarning").mockReturnValue();

      // A collection as a key is what the parser warns about.
      await downloadGiven(
        Buffer.from("? [hidden-token]\n: 1\n").toString("base64"),
      );

      expect(warn).not.toHaveBeenCalled();
    });
  });
});
