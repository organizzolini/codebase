import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../testing/environment";
import { createFakeProcessRunner } from "../../../../../testing/fake-process-runner";
import { captureReport } from "../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../testing/temporary-workspace";
import { ProcessRunnerService } from "../../../process-runner/process-runner.service";
import { ReporterService } from "../../../reporter/reporter.service";

import { KubeconfigService } from "./kubeconfig.service";

import type { FakeMachine } from "../../../../../testing/fake-process-runner";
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
      mocks: [ProcessRunnerService, ReporterService],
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
      const { commands, runner } = createFakeProcessRunner(machine);
      const { module } = await buildTestingModule(KubeconfigService, {
        providers: [
          { provide: ProcessRunnerService, useValue: runner },
          ReporterService,
        ],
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

      subject.downloadKubeconfig();

      expect(commands).toStrictEqual([LIST_LINE, VIEW_LINE]);
      expect(fs.readFileSync(file, "utf8")).toBe(KUBECONFIG_TEXT);
      expect(fs.statSync(file).mode.toString(8).slice(-3)).toBe("600");
      expect(report.join("\n")).not.toContain("apiVersion");
    });

    it("leaves an existing kubeconfig alone", async () => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, "kept\n");

      const { commands, subject } = await build({ installed: ["linode-cli"] });

      subject.downloadKubeconfig();

      expect(commands).toStrictEqual([]);
      expect(fs.readFileSync(file, "utf8")).toBe("kept\n");
      expect(report.join("\n")).toContain("already");
    });

    it("skips with a hint when linode-cli is not installed", async () => {
      const { commands, subject } = await build({});

      subject.downloadKubeconfig();

      expect(commands).toStrictEqual([]);
      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("linode-cli");
    });

    it("skips when linode-cli cannot list clusters", async () => {
      const { subject } = await build({
        installed: ["linode-cli"],
        responses: { [LIST_LINE]: { output: "Not authorized", status: 1 } },
      });

      subject.downloadKubeconfig();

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

      subject.downloadKubeconfig();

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

      subject.downloadKubeconfig();

      expect(fs.existsSync(file)).toBe(false);
      expect(report.join("\n")).toContain("not a kubeconfig");
    });
  });
});
