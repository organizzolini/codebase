import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeMachine } from "../../../testing/fake-machine";
import { DependenciesService } from "../dependencies/dependencies.service";
import { ShellConfigurationService } from "../shell-configuration/shell-configuration.service";
import { StepTimerService } from "../software/modules/step-timer/step-timer.service";
import { SoftwareService } from "../software/software.service";

import { EnvironmentFilesService } from "./modules/environment-files/environment-files.service";
import { KubeconfigService } from "./modules/kubeconfig/kubeconfig.service";
import { LocalServicesService } from "./modules/local-services/local-services.service";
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
    providers: [
      { provide: DependenciesService, useValue: dependencies },
      { provide: EnvironmentFilesService, useValue: environmentFiles },
      { provide: KubeconfigService, useValue: kubeconfig },
      { provide: LocalServicesService, useValue: localServices },
      ...createFakeMachine({ platform }).providers,
      { provide: RemoteCacheService, useValue: remoteCache },
      { provide: ShellConfigurationService, useValue: shell },
      { provide: SoftwareService, useValue: software },
      StepTimerService,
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
        LocatorService,
        RemoteCacheService,
        ShellConfigurationService,
        SoftwareService,
        StepTimerService,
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
    expect(steps.kubeconfig.writeKubeconfig).toHaveBeenCalledWith();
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
    expect(steps.kubeconfig.writeKubeconfig).not.toHaveBeenCalled();
    expect(steps.dependencies.installDependencies).not.toHaveBeenCalled();
  });

  it("prints how long each Linux step and the whole setup took", async () => {
    expect.hasAssertions();

    const info = vi.spyOn(console, "info").mockReturnValue(undefined);
    const steps = await createSteps("linux");

    await steps.service.setUp();

    for (const step of ["Software", "Local services", "Linux setup"]) {
      expect(info).toHaveBeenCalledWith(
        expect.stringMatching(
          new RegExp(String.raw`^⏱️ {2}${step}: \d+\.\ds$`, "u"),
        ),
      );
    }

    info.mockRestore();
  });

  it("refuses an operating system it has no steps for", async () => {
    expect.hasAssertions();

    const steps = await createSteps("win32");

    await expect(steps.service.setUp()).rejects.toThrow(
      "Unsupported operating system: win32. Use macOS or Linux.",
    );
  });
});
