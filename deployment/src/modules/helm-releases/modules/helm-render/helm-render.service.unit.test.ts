import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ExecutionService, HelmService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { HelmReleasesService } from "../../helm-releases.service";

import { HelmRenderService } from "./helm-render.service";

import type {
  ProcessesFake,
  ScriptedCommand,
} from "../../../../../testing/mocks";

/** Two charts, one with project values. */
const charts = (): string => {
  const root = createTemporaryDirectory("charts", TEMPORARY_ROOT);
  const files = {
    "infrastructure/helm/alpha/Chart.yaml": "name: alpha",
    "infrastructure/helm/alpha/values/base.yaml": 'image:\n  tag: ""',
    "projects/common/store/infrastructure/helm/beta/Chart.yaml": "name: beta",
    "projects/common/store/infrastructure/helm/beta/values/base.yaml": "a: 1",
    "projects/group/web/infrastructure/helm-values.yaml": "chart: alpha",
  };

  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }

  return root;
};

/** The helm arguments the two charts' releases are given. */
const arguments_ = (root: string): string[] => {
  const directories: Record<string, string> = {
    alpha: "infrastructure/helm/alpha",
    beta: "projects/common/store/infrastructure/helm/beta",
  };
  const base = (chart: string): string =>
    `${root}/${directories[chart]} --namespace default --values ${root}/${directories[chart]}/values/base.yaml`;
  const web = `--values ${root}/projects/group/web/infrastructure/helm-values.yaml`;
  const tag = "--set-string image.tag=0.0.0";

  return [
    `${base("alpha")} ${tag}`,
    base("beta"),
    `${base("alpha")} ${web} ${tag}`,
  ];
};

/** Builds the service over the processes fake, answering from the script. */
const build = async (
  script: Record<string, ScriptedCommand> = {},
): Promise<{ fake: ProcessesFake; subject: HelmRenderService }> => {
  const { fake, module } = await buildProcessesTestingModule(
    HelmRenderService,
    {
      providers: [HelmReleasesService],
    },
  );

  scriptCommands(fake, script);

  return { fake, subject: await module.resolve(HelmRenderService) };
};

describe(HelmRenderService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(HelmRenderService, {
      mocks: [ExecutionService, HelmReleasesService, HelmService],
    });

    expect(instance).toBeInstanceOf(HelmRenderService);
  });

  it("renders every release into its own file in the directory", async () => {
    expect.hasAssertions();

    const root = charts();
    const directory = path.join(
      createTemporaryDirectory("helm", TEMPORARY_ROOT),
      "nested",
    );
    const { fake, subject } = await build();

    subject.render(directory, root);

    expect(fs.existsSync(directory)).toBe(true);
    expect(fake.commands).toStrictEqual(
      ["alpha", "beta", "alpha-web"].map(
        (release, index) =>
          `helm template ${release} ${arguments_(root)[index] ?? ""}`,
      ),
    );
  });

  it("fails a render that helm fails, naming the command", async () => {
    expect.hasAssertions();

    const directory = createTemporaryDirectory("helm", TEMPORARY_ROOT);
    const { subject } = await build({
      "helm template *": { status: 1, stderr: "bad chart" },
    });

    expect(() => {
      subject.render(directory, charts());
    }).toThrow("bad chart");
  });
});
