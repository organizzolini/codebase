import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { HelmReleasesService } from "../../helm-releases.service";

import { ClusterJobsService } from "./cluster-jobs.service";

import type { ProcessesFake } from "../../../../../testing/mocks";
import type { ClusterJob } from "./cluster-jobs.types";
import type { ExecutionResult } from "@codebase/processes";

const GET =
  "kubectl get job lexico-cli-kubernetes-job --namespace lexico --ignore-not-found --output json";

const CREATE = "kubectl create --namespace lexico --filename -";

const DELETE =
  "kubectl delete --raw /apis/batch/v1/namespaces/lexico/jobs/lexico-cli-kubernetes-job --filename -";

const RENDER = "helm template";

/** What the cluster says to a Job whose name is taken. */
const TAKEN = {
  status: 1,
  stderr: `Error from server (AlreadyExists): error when creating "STDIN": jobs.batch "lexico-cli-kubernetes-job" already exists`,
};

const INGESTION: ClusterJob = {
  arguments: ["dictionary", "--start=a"],
  project: "lexico",
  target: "staging",
};

/** The Job the cluster holds. */
const held = (
  conditions?: { status: string; type: string }[],
  name = "lexico-cli-kubernetes-job",
): string =>
  JSON.stringify({
    metadata: { name, namespace: "lexico", uid: "uid-1" },
    status: conditions === undefined ? {} : { conditions },
  });

describe(ClusterJobsService, () => {
  let workspace: string;

  /** Prepares a start over a scripted cluster. */
  const prepare = async (
    job: ClusterJob = INGESTION,
    script: Readonly<Record<string, Partial<ExecutionResult>>> = {},
    isNameTaken = false,
  ): Promise<{
    calls: ProcessesFake["execution"]["calls"];
    run: () => string;
  }> => {
    const {
      fake: { execution },
      module,
    } = await buildProcessesTestingModule(ClusterJobsService, {
      providers: [HelmReleasesService],
    });
    let isTaken = isNameTaken;
    execution.respond((command) => {
      const line = execution.commandLine(command);
      if (line === DELETE) isTaken = false;
      if (line === CREATE && isTaken) return TAKEN;

      return line.startsWith(RENDER)
        ? { stdout: "kind: Job", ...script[RENDER] }
        : (script[line] ?? {});
    });
    const service = await module.resolve(ClusterJobsService);

    return { calls: execution.calls, run: () => service.start(job, workspace) };
  };

  beforeEach(() => {
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    writeFileTree(workspace, {
      "infrastructure/helm/kubernetes-deployment/Chart.yaml": "",
      "infrastructure/helm/kubernetes-job/Chart.yaml": "",
      "projects/lexico/lexico-api/infrastructure/helm-values.yaml":
        "chart: kubernetes-deployment",
      "projects/lexico/lexico-cli/infrastructure/helm-values.yaml":
        "chart: kubernetes-job",
      "projects/meanderaw/meanderaw-cli/infrastructure/helm-values.yaml":
        "chart: kubernetes-job",
    });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ClusterJobsService, {
      mocks: [ExecutionService, HelmReleasesService],
    });

    expect(instance).toBeInstanceOf(ClusterJobsService);
  });

  it("creates the manifest helm renders, and says how to follow it", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare();
    const message = run();

    expect(calls.map(({ command }) => command.join(" "))).toStrictEqual([
      expect.stringContaining("helm template lexico-cli "),
      CREATE,
    ]);
    expect(calls.at(-1)?.options?.input).toBe("kind: Job");
    expect(message).toContain("which writes `lexico_staging`");
    expect(message).toContain(
      "kubectl logs -f job/lexico-cli-kubernetes-job -n lexico",
    );
  });

  it("renders the project's own values, then the run's", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare({
      ...INGESTION,
      settings: { LIMIT: "5" },
    });
    run();

    expect(calls[0]?.command).toContain(
      path.join(
        workspace,
        "projects/lexico/lexico-cli/infrastructure/helm-values.yaml",
      ),
    );
    expect(JSON.parse(String(calls[0]?.options?.input))).toStrictEqual({
      args: ["main.js", "dictionary", "--start=a"],
      database: "lexico_staging",
      settings: { LIMIT: "5" },
    });
  });

  it("doubles every dollar sign, so Kubernetes expands no argument", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare({
      ...INGESTION,
      arguments: ["dictionary", "--end=$(HOME)"],
    });
    run();

    expect(JSON.parse(String(calls[0]?.options?.input))).toHaveProperty(
      "args",
      ["main.js", "dictionary", "--end=$$(HOME)"],
    );
  });

  it.each(["Complete", "Failed"])(
    "removes a Job that is %s by its uid before creating the next",
    async (type) => {
      expect.hasAssertions();

      const { calls, run } = await prepare(
        INGESTION,
        { [GET]: { stdout: held([{ status: "True", type }]) } },
        true,
      );
      run();

      expect(
        calls.slice(1).map(({ command }) => command.join(" ")),
      ).toStrictEqual([CREATE, GET, DELETE, CREATE]);
      expect(JSON.parse(String(calls[3]?.options?.input))).toHaveProperty(
        "preconditions",
        {
          uid: "uid-1",
        },
      );
    },
  );

  it.each([
    ["has no conditions yet", undefined],
    ["has not failed", [{ status: "False", type: "Failed" }]],
    ["is suspended", [{ status: "True", type: "Suspended" }]],
  ])("refuses to start while a Job %s", async (_state, conditions) => {
    expect.hasAssertions();

    const { calls, run } = await prepare(
      INGESTION,
      { [GET]: { stdout: held(conditions) } },
      true,
    );

    expect(run).toThrow("is still running, and a project runs one Job");
    expect(calls.map(({ command }) => command.join(" "))).not.toContain(DELETE);
  });

  it("names the projects that run in the cluster when given another", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare({ ...INGESTION, project: "identity" });

    expect(run).toThrow(
      "identity has no command line that runs in the cluster: choose lexico, meanderaw",
    );
    expect(calls).toStrictEqual([]);
  });

  it("keeps the finished Job when the cluster refuses the next", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare(INGESTION, {
      [CREATE]: { status: 1, stderr: "(Forbidden)" },
    });

    expect(run).toThrow("(Forbidden)");
    expect(calls.map(({ command }) => command.join(" "))).not.toContain(DELETE);
  });

  it("starts nothing when helm cannot render the Job", async () => {
    expect.hasAssertions();

    const { calls, run } = await prepare(INGESTION, {
      [RENDER]: { status: 1 },
    });

    expect(run).toThrow("helm template");
    expect(calls).toHaveLength(1);
  });

  it("lists the Jobs of every namespace that have not ended", async () => {
    expect.hasAssertions();

    const {
      fake: { execution },
      module,
    } = await buildProcessesTestingModule(ClusterJobsService, {
      mocks: [HelmReleasesService],
    });
    execution.script(
      ["kubectl", "get", "jobs", "--all-namespaces", "--output", "json"],
      {
        stdout: `{"items":[${[
          held([{ status: "True", type: "Complete" }], "finished"),
          held(undefined, "running"),
        ].join(",")}]}`,
      },
    );
    const service = await module.resolve(ClusterJobsService);

    expect(service.listRunning()).toStrictEqual(["lexico/running"]);
  });
});
