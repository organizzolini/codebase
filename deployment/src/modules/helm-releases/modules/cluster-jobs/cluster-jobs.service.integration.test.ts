import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { K3sContainer } from "@testcontainers/k3s";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { z } from "zod";

import { ProcessesModule } from "@codebase/processes";
import { useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HelmReleasesModule } from "../../helm-releases.module";

import { ClusterJobsService } from "./cluster-jobs.service";

import type { StartedK3sContainer } from "@testcontainers/k3s";

/** The Kubernetes minor version the cluster runs. */
const K3S_IMAGE = "rancher/k3s:v1.37.4-k3s1";

/** Long enough to pull the image and boot on a CI runner. */
const CLUSTER_TIMEOUT_MILLISECONDS = 240_000;

/** Long enough for several calls to a busy cluster. */
const JOB_TIMEOUT_MILLISECONDS = 60_000;

const ROOT = path.resolve(import.meta.dirname, "../../../../../..");

const CHART = path.join(ROOT, "infrastructure/helm/cluster-jobs");

const JOB = "lexico-cli-kubernetes-job";

/** The parts of a Job's manifest that a test tampers with. */
const manifestSchema = z.looseObject({
  metadata: z.object({ name: z.string() }).loose(),
  spec: z.looseObject({
    parallelism: z.number().optional(),
    template: z.looseObject({
      metadata: z.looseObject({ labels: z.record(z.string(), z.string()) }),
      spec: z.looseObject({
        containers: z.array(
          z.looseObject({
            args: z.array(z.string()),
            env: z.array(z.looseObject({ name: z.string() })),
            image: z.string(),
          }),
        ),
      }),
    }),
  }),
});

type Container = Manifest["spec"]["template"]["spec"]["containers"][number];

type Manifest = z.infer<typeof manifestSchema>;

vi.setConfig({
  hookTimeout: JOB_TIMEOUT_MILLISECONDS,
  testTimeout: JOB_TIMEOUT_MILLISECONDS,
});

describe("cluster jobs as the agents' account", () => {
  const directory = useTemporaryDirectory("cluster");
  let administrator: string;
  let agent: string;
  let allowed: string;
  let cluster: StartedK3sContainer;
  let service: ClusterJobsService;

  /** Runs kubectl as the administrator. */
  const asAdministrator = (parameters: string[], input?: string): string =>
    execFileSync("kubectl", ["--kubeconfig", administrator, ...parameters], {
      encoding: "utf8",
      input,
    });

  /** Runs kubectl as the agents' account, and returns all it printed. */
  const asAgent = (parameters: string[], input?: string): string => {
    const { stderr, stdout } = spawnSync(
      "kubectl",
      ["--kubeconfig", agent, ...parameters],
      {
        encoding: "utf8",
        input,
      },
    );

    return `${stdout}${stderr}`;
  };

  /** Asks for a tampered copy of an allowed Job, which nothing keeps. */
  const request = (
    change: (container: Container, manifest: Manifest) => void,
    namespace = "lexico",
  ): string => {
    const manifest = manifestSchema.parse(JSON.parse(allowed));
    const [container] = manifest.spec.template.spec.containers;
    if (container === undefined) throw new Error("the Job has no container");
    change(container, manifest);

    return asAgent(
      ["create", "--dry-run=server", "--namespace", namespace, "-f", "-"],
      JSON.stringify(manifest),
    );
  };

  /** Starts the Job most tests need. */
  const startIngestion = (): string =>
    service.start(
      {
        arguments: ["dictionary", "--start=a", "--end=$(HOME)"],
        project: "lexico",
        target: "staging",
      },
      ROOT,
    );

  beforeAll(async () => {
    // A development machine may still run version 1 of cgroups, which the kubelet refuses.
    cluster = await new K3sContainer(K3S_IMAGE)
      .withCommand([
        "server",
        "--disable=traefik",
        "--kubelet-arg=fail-cgroupv1=false",
      ])
      .start();
    administrator = path.join(directory(), "administrator.yaml");
    agent = path.join(directory(), "agent.yaml");
    fs.writeFileSync(administrator, cluster.getKubeConfig());
    fs.copyFileSync(administrator, agent);

    for (const namespace of [
      "organizzolini",
      "caelundas",
      "enumerrans",
      "lexico",
      "meanderaw",
    ]) {
      asAdministrator(["create", "namespace", namespace]);
    }
    asAdministrator(["create", "priorityclass", "batch-low", "--value=-10"]);
    asAdministrator([
      "create",
      "sa",
      "cluster-reader",
      "--namespace=organizzolini",
    ]);
    asAdministrator([
      "create",
      "clusterrolebinding",
      "cluster-reader",
      "--clusterrole=view",
      "--serviceaccount=organizzolini:cluster-reader",
    ]);
    const chart = ["template", "cluster-jobs", CHART];
    const values = ["--values", path.join(CHART, "values/base.yaml")];
    asAdministrator(
      ["apply", "-f", "-"],
      execFileSync("helm", [...chart, ...values], { encoding: "utf8" }),
    );

    const token = asAdministrator([
      "create",
      "token",
      "cluster-reader",
      "--namespace=organizzolini",
    ]).trim();
    asAgent(["config", "set-credentials", "agent", `--token=${token}`]);
    asAgent(["config", "set-context", "--current", "--user=agent"]);

    vi.stubEnv("KUBECONFIG", agent);
    const { module } = await buildTestingModule(ClusterJobsService, {
      imports: [HelmReleasesModule, ProcessesModule],
    });
    service = await module.resolve(ClusterJobsService);

    // The API server takes a moment to enforce a new policy.
    await vi.waitFor(
      () => {
        const answer = asAgent([
          "create",
          "job",
          "probe",
          "--image=probe",
          "--dry-run=server",
          "--namespace=lexico",
        ]);
        if (!answer.includes("must be named")) throw new Error(answer);
      },
      { interval: 500, timeout: JOB_TIMEOUT_MILLISECONDS },
    );

    // A rendered Job, as `start` sends it, for the tests to tamper with.
    startIngestion();
    const { metadata, spec } = manifestSchema.parse(
      JSON.parse(
        asAdministrator([
          "get",
          "job",
          JOB,
          "--namespace=lexico",
          "--output=json",
        ]),
      ),
    );
    // The labels the cluster adds name the Job it was, which another may not carry.
    const labels = Object.fromEntries(
      Object.entries(spec.template.metadata.labels).filter(([label]) =>
        label.startsWith("app.kubernetes.io/"),
      ),
    );
    allowed = JSON.stringify({
      apiVersion: "batch/v1",
      kind: "Job",
      metadata: { name: metadata.name },
      spec: { template: { metadata: { labels }, spec: spec.template.spec } },
    });
  }, CLUSTER_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    asAdministrator(["delete", "jobs", "--all", "--namespace=lexico"]);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await cluster.stop();
  });

  it("starts a listed command, and no second Job while it runs", () => {
    expect.hasAssertions();

    expect(startIngestion()).toContain("which writes `lexico_staging`");
    expect(startIngestion).toThrow("is still running");
    expect(
      asAgent([
        "get",
        "job",
        JOB,
        "--namespace=lexico",
        "--output=jsonpath={.spec.template.spec.containers[0].args}",
      ]),
    ).toBe('["main.js","dictionary","--start=a","--end=$$(HOME)"]');
  });

  it.each(["caelundas", "enumerrans", "lexico", "meanderaw"])(
    "starts a copy of %s's staging database onto production",
    (project) => {
      expect.hasAssertions();

      expect(
        service.start(
          {
            arguments: [
              "postgresql-sync",
              `--project=${project}`,
              "--source=staging",
              "--target=production",
              "--mode=merge",
              "--direct",
              "--refresh-views",
              "--table=words",
              "--dry-run",
            ],
            project,
            target: "production",
          },
          ROOT,
        ),
      ).toContain(`which writes \`${project}_production\``);
    },
  );

  it(
    "replaces a Job that finished",
    async () => {
      expect.hasAssertions();

      startIngestion();
      const uid = (): string =>
        asAdministrator([
          "get",
          "job",
          JOB,
          "--namespace=lexico",
          "--output=jsonpath={.metadata.uid}",
        ]);
      const first = uid();
      asAdministrator([
        "patch",
        "job",
        JOB,
        "--namespace=lexico",
        '--patch={"spec":{"activeDeadlineSeconds":1}}',
      ]);
      asAdministrator([
        "wait",
        `job/${JOB}`,
        "--namespace=lexico",
        "--for=condition=failed",
        "--timeout=50s",
      ]);

      // The finished Job's name frees once its deletion lands.
      await vi.waitFor(startIngestion, { interval: 500, timeout: 20_000 });

      expect(uid()).not.toBe(first);
    },
    JOB_TIMEOUT_MILLISECONDS * 2,
  );

  it("lets the account stop the project's Job, and no other", () => {
    expect.hasAssertions();

    startIngestion();

    expect(
      asAgent(["delete", "job", JOB, "--namespace=lexico", "--wait=false"]),
    ).toContain("deleted");
    expect(
      asAgent(["delete", "job", "backup", "--namespace=lexico"]),
    ).toContain("Forbidden");
  });

  it.each([
    ["read a Secret", ["get", "secrets", "--namespace=lexico"]],
    [
      "change a Job",
      ["patch", "job", JOB, "--namespace=lexico", '--patch={"spec":{}}'],
    ],
    ["run a pod", ["run", "pod", "--image=pod", "--namespace=lexico"]],
    [
      "start a Job elsewhere",
      ["create", "job", "job", "--image=job", "--namespace=organizzolini"],
    ],
  ])("does not let the account %s", (_action, parameters) => {
    expect.hasAssertions();

    startIngestion();

    expect(asAgent(parameters)).toMatch(/forbidden: User .* cannot/u);
  });

  it("accepts the Job the tampered ones start from", () => {
    expect.hasAssertions();

    expect(request(() => undefined)).toContain("created");
  });

  it.each<[string, string, Parameters<typeof request>[0]]>([
    [
      "another name",
      "must be named",
      (_container, { metadata }) => {
        metadata.name = "mine";
      },
    ],
    [
      "several pods at once",
      "must be named",
      (_container, { spec }) => {
        spec.parallelism = 2;
      },
    ],
    [
      "the pods of another workload",
      "must be named",
      (_container, { spec }) => {
        spec["manualSelector"] = true;
        spec["selector"] = {
          matchLabels: spec.template.metadata.labels,
        };
      },
    ],
    [
      "the labels a Service sends requests to",
      "must carry the labels",
      (_container, { spec }) => {
        spec.template.metadata.labels = {
          "app.kubernetes.io/component": "server",
          "app.kubernetes.io/instance": "lexico-api",
          "app.kubernetes.io/name": "kubernetes-deployment",
        };
      },
    ],
    [
      "an annotation for the node's plugins",
      "must carry the labels",
      (_container, { spec }) => {
        spec.template.metadata["annotations"] = { address: "10.0.0.1" };
      },
    ],
    [
      "a second container",
      "one container",
      (container, { spec }) => {
        spec.template.spec.containers.push({ ...container, name: "second" });
      },
    ],
    [
      "an init container",
      "one container",
      (container, { spec }) => {
        spec.template.spec["initContainers"] = [{ ...container, name: "init" }];
      },
    ],
    [
      "a folder of the node",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["volumes"] = [
          { hostPath: { path: "/" }, name: "tmp" },
        ];
      },
    ],
    [
      "a Secret as a volume",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["volumes"] = [
          { name: "tmp", secret: { secretName: "ghcr-pull" } },
        ];
      },
    ],
    [
      "the node's network",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["hostNetwork"] = true;
      },
    ],
    [
      "its own address for the database host",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["hostAliases"] = [
          {
            hostnames: ["postgres-rw.organizzolini.svc.cluster.local"],
            ip: "203.0.113.1",
          },
        ];
      },
    ],
    [
      "another service account",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["serviceAccountName"] = "other";
      },
    ],
    [
      "another priority",
      "one container",
      (_container, { spec }) => {
        delete spec.template.spec["priorityClassName"];
        delete spec.template.spec["priority"];
      },
    ],
    [
      "a chosen node",
      "one container",
      (_container, { spec }) => {
        spec.template.spec["nodeName"] = "node";
      },
    ],
    [
      "the password in a mount's path",
      "may mount only its scratch folder",
      (container) => {
        container["volumeMounts"] = [
          {
            mountPath: "/tmp",
            name: "tmp",
            subPathExpr: "$(LEXICO_POSTGRES_PASSWORD)",
          },
        ];
      },
    ],
    [
      "a mount over the program",
      "may mount only its scratch folder",
      (container) => {
        container["volumeMounts"] = [{ mountPath: "/app", name: "tmp" }];
      },
    ],
    [
      "the root user",
      "security settings",
      (container) => {
        container["securityContext"] = {
          allowPrivilegeEscalation: false,
          capabilities: { drop: ["ALL"] },
          readOnlyRootFilesystem: true,
          runAsUser: 0,
        };
      },
    ],
    [
      "no security settings",
      "security settings",
      (container) => {
        delete container["securityContext"];
      },
    ],
    [
      "another image",
      "must run a release",
      (container) => {
        container.image = "docker.io/library/busybox:1.0.0";
      },
    ],
    [
      "an unreleased image",
      "must run a release",
      (container) => {
        container.image = "ghcr.io/organizzolini/lexico-cli:latest";
      },
    ],
    [
      "a command of its own",
      "must run a release",
      (container) => {
        container["command"] = ["node", "--eval", "process.env"];
      },
    ],
    [
      "a lifecycle hook",
      "must run a release",
      (container) => {
        container["lifecycle"] = { preStop: { exec: { command: ["env"] } } };
      },
    ],
    [
      "a probe",
      "must run a release",
      (container) => {
        container["livenessProbe"] = { exec: { command: ["env"] } };
      },
    ],
    [
      "another entry file",
      "arguments must be main.js",
      (container) => {
        container.args = ["--eval", "dictionary"];
      },
    ],
    [
      "an unlisted command",
      "arguments must be main.js",
      (container) => {
        container.args = ["main.js", "clear"];
      },
    ],
    [
      "the password as an argument",
      "arguments must be main.js",
      (container) => {
        container.args.push("--start=$(LEXICO_POSTGRES_PASSWORD)");
      },
    ],
    [
      "a condition for a copy to run as SQL",
      "may be told only",
      (container) => {
        container.args = ["main.js", "postgresql-sync", "--filter=words=true"];
      },
    ],
    [
      "a copy from production onto staging",
      "may be told only",
      (container) => {
        container.args = ["main.js", "postgresql-sync", "--source=production"];
      },
    ],
    [
      "a whole Secret as its environment",
      "environment may name only",
      (container) => {
        container["envFrom"] = [{ secretRef: { name: "lexico-postgres" } }];
      },
    ],
    [
      "a setting nobody listed",
      "environment may name only",
      (container) => {
        container.env.push({ name: "NODE_OPTIONS", value: "--inspect" });
      },
    ],
    [
      "another database host",
      "environment may name only",
      (container) => {
        container.env = [
          { name: "LEXICO_POSTGRES_HOST", value: "attacker.example.com" },
        ];
      },
    ],
    [
      "another project's database",
      "environment may name only",
      (container) => {
        container.env = [
          { name: "LEXICO_POSTGRES_DATABASE", value: "identity_production" },
        ];
      },
    ],
    [
      "another Secret as its password",
      "environment may name only",
      (container) => {
        container.env = [
          {
            name: "LEXICO_POSTGRES_PASSWORD",
            valueFrom: { secretKeyRef: { key: "password", name: "ghcr-pull" } },
          },
        ];
      },
    ],
  ])("refuses a Job with %s", (_name, message, change) => {
    expect.hasAssertions();

    expect(request(change)).toContain(message);
  });

  it("lets skyfield read the pinned sources alone", () => {
    expect.hasAssertions();

    const start = (...options: string[]): string =>
      service.start(
        {
          arguments: ["skyfield", ...options],
          project: "caelundas",
          target: "staging",
        },
        ROOT,
      );
    asAdministrator(["delete", "jobs", "--all", "--namespace=caelundas"]);

    expect(() => start("--stars=https://example.com/stars.json")).toThrow(
      "take no options here: skyfield",
    );
    expect(start()).toContain("which writes `caelundas_staging`");
  });

  it("refuses one project's Job in another's namespace", () => {
    expect.hasAssertions();

    expect(request(() => undefined, "meanderaw")).toContain("must be named");
  });
});
