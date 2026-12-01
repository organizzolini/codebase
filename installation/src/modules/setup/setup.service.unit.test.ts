import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeProcessRunner } from "../../../testing/fake-process-runner";
import { DependenciesService } from "../dependencies/dependencies.service";
import { EnvironmentFilesService } from "../environment-files/environment-files.service";
import { LocalServicesService } from "../local-services/local-services.service";
import { ProcessRunnerService } from "../process-runner/process-runner.service";
import { ReporterService } from "../reporter/reporter.service";
import { ShellConfigurationService } from "../shell-configuration/shell-configuration.service";
import { SoftwareService } from "../software/software.service";

import { KubeconfigService } from "./modules/kubeconfig/kubeconfig.service";
import { RemoteCacheService } from "./modules/remote-cache/remote-cache.service";
import { SetupService } from "./setup.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

/** Mocked setup steps, with the service built over them. */
interface Steps {
  dependencies: DeepMocked<DependenciesService>;
  environmentFiles: DeepMocked<EnvironmentFilesService>;
  kubeconfig: DeepMocked<KubeconfigService>;
  localServices: DeepMocked<LocalServicesService>;
  remoteCache: DeepMocked<RemoteCacheService>;
  service: SetupService;
  shell: DeepMocked<ShellConfigurationService>;
  software: DeepMocked<SoftwareService>;
}

/** Builds the service over a machine that runs the given operating system. */
async function createSteps(platform: NodeJS.Platform): Promise<Steps> {
  const dependencies = createMock<DependenciesService>();
  const environmentFiles = createMock<EnvironmentFilesService>();
  const kubeconfig = createMock<KubeconfigService>();
  const localServices = createMock<LocalServicesService>();
  const remoteCache = createMock<RemoteCacheService>();
  const shell = createMock<ShellConfigurationService>();
  const software = createMock<SoftwareService>();
  const { module } = await buildTestingModule(SetupService, {
    mocks: [ReporterService],
    providers: [
      { provide: DependenciesService, useValue: dependencies },
      { provide: EnvironmentFilesService, useValue: environmentFiles },
      { provide: KubeconfigService, useValue: kubeconfig },
      { provide: LocalServicesService, useValue: localServices },
      {
        provide: ProcessRunnerService,
        useValue: createFakeProcessRunner({ platform }).runner,
      },
      { provide: RemoteCacheService, useValue: remoteCache },
      { provide: ShellConfigurationService, useValue: shell },
      { provide: SoftwareService, useValue: software },
    ],
  });

  return {
    dependencies,
    environmentFiles,
    kubeconfig,
    localServices,
    remoteCache,
    service: await module.resolve(SetupService),
    shell,
    software,
  };
}

describe(SetupService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SetupService, {
      mocks: [
        DependenciesService,
        EnvironmentFilesService,
        KubeconfigService,
        LocalServicesService,
        ProcessRunnerService,
        RemoteCacheService,
        ShellConfigurationService,
        SoftwareService,
        ReporterService,
      ],
    });

    expect(instance).toBeInstanceOf(SetupService);
  });

  it("sets up a Mac with the shell, software, files, remote cache, kubeconfig, and dependencies", async () => {
    expect.hasAssertions();

    const steps = await createSteps("darwin");

    await steps.service.setUp();

    expect(steps.shell.configureShell).toHaveBeenCalledWith();
    expect(steps.software.installSoftware).toHaveBeenCalledWith();
    expect(
      steps.environmentFiles.createEnvironmentFiles,
    ).toHaveBeenCalledWith();
    expect(steps.remoteCache.setUpRemoteCache).toHaveBeenCalledWith();
    expect(steps.kubeconfig.downloadKubeconfig).toHaveBeenCalledWith();
    expect(steps.dependencies.installDependencies).toHaveBeenCalledWith();
    expect(steps.localServices.startLocalServices).not.toHaveBeenCalled();
  });

  it("sets up Linux with the files, the software it can have, and the local services", async () => {
    expect.hasAssertions();

    const steps = await createSteps("linux");

    await steps.service.setUp();

    expect(
      steps.environmentFiles.createEnvironmentFiles,
    ).toHaveBeenCalledWith();
    expect(steps.software.installSoftware).toHaveBeenCalledWith();
    expect(steps.localServices.startLocalServices).toHaveBeenCalledWith();
    expect(steps.shell.configureShell).not.toHaveBeenCalled();
    expect(steps.remoteCache.setUpRemoteCache).not.toHaveBeenCalled();
    expect(steps.kubeconfig.downloadKubeconfig).not.toHaveBeenCalled();
    expect(steps.dependencies.installDependencies).not.toHaveBeenCalled();
  });

  it("refuses an operating system it has no steps for", async () => {
    expect.hasAssertions();

    const steps = await createSteps("win32");

    await expect(steps.service.setUp()).rejects.toThrow(
      "Unsupported operating system: win32. Use macOS or Linux.",
    );
  });
});
