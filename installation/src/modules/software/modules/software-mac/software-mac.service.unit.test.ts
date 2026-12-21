import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareDatabaseService } from "../software-database/software-database.service";
import { SoftwareNamedService } from "../software-named/software-named.service";
import { SoftwarePythonService } from "../software-python/software-python.service";

import { SoftwareDockerService } from "./modules/software-docker/software-docker.service";
import { SoftwareGpgService } from "./modules/software-gpg/software-gpg.service";
import { SoftwareInfraService } from "./modules/software-infra/software-infra.service";
import { SoftwareOllamaService } from "./modules/software-ollama/software-ollama.service";
import { SoftwareMacService } from "./software-mac.service";

describe(SoftwareMacService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareMacService, {
      mocks: [
        SoftwarePythonService,
        SoftwareOllamaService,
        SoftwareDockerService,
        SoftwareGpgService,
        SoftwareInfraService,
        SoftwareNamedService,
        SoftwareDatabaseService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwareMacService);
  });

  it("installs every macOS tool group in order", async () => {
    expect.hasAssertions();

    const python = createMock<SoftwarePythonService>();
    const ollama = createMock<SoftwareOllamaService>();
    const docker = createMock<SoftwareDockerService>();
    const gpg = createMock<SoftwareGpgService>();
    const infra = createMock<SoftwareInfraService>();
    const named = createMock<SoftwareNamedService>();
    const database = createMock<SoftwareDatabaseService>();
    const { module } = await buildTestingModule(SoftwareMacService, {
      providers: [
        { provide: SoftwarePythonService, useValue: python },
        { provide: SoftwareOllamaService, useValue: ollama },
        { provide: SoftwareDockerService, useValue: docker },
        { provide: SoftwareGpgService, useValue: gpg },
        { provide: SoftwareInfraService, useValue: infra },
        { provide: SoftwareNamedService, useValue: named },
        { provide: SoftwareDatabaseService, useValue: database },
      ],
    });
    const service = await module.resolve(SoftwareMacService);

    await service.installWithHomebrew();

    expect(python.installPython).toHaveBeenCalledWith();
    expect(ollama.installOllama).toHaveBeenCalledWith();
    expect(docker.installDocker).toHaveBeenCalledWith();
    expect(gpg.installGpgSigning).toHaveBeenCalledWith();
    expect(infra.installInfrastructureTools).toHaveBeenCalledWith();
    expect(named.install).toHaveBeenCalledWith(["infrastructure"]);
    expect(database.installDatabaseTools).toHaveBeenCalledWith();
  });
});
