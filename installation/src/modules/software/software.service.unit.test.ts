import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { LocatorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeMachine } from "../../../testing/fake-machine";
import { SshSigningService } from "../ssh-signing/ssh-signing.service";

import { SoftwareLinuxService } from "./modules/software-linux/software-linux.service";
import { SoftwareMacService } from "./modules/software-mac/software-mac.service";
import { SoftwareService } from "./software.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

/** Mocked software install steps, with the service built over them. */
interface Steps {
  linux: DeepMocked<SoftwareLinuxService>;
  mac: DeepMocked<SoftwareMacService>;
  service: SoftwareService;
  sshSigning: DeepMocked<SshSigningService>;
}

/** Builds the service over a machine that runs the given operating system. */
async function createSteps(platform: NodeJS.Platform): Promise<Steps> {
  const linux = createMock<SoftwareLinuxService>();
  const mac = createMock<SoftwareMacService>();
  const sshSigning = createMock<SshSigningService>();
  const { module } = await buildTestingModule(SoftwareService, {
    providers: [
      { provide: SoftwareMacService, useValue: mac },
      { provide: SoftwareLinuxService, useValue: linux },
      { provide: SshSigningService, useValue: sshSigning },
      ...createFakeMachine({ platform }).providers,
    ],
  });

  return {
    linux,
    mac,
    service: await module.resolve(SoftwareService),
    sshSigning,
  };
}

describe(SoftwareService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareService, {
      mocks: [
        SoftwareMacService,
        SoftwareLinuxService,
        SshSigningService,
        LocatorService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwareService);
  });

  it("installs everything through Homebrew on a Mac, then verifies SSH signatures", async () => {
    expect.hasAssertions();

    const steps = await createSteps("darwin");

    await steps.service.installSoftware();

    expect(steps.mac.installWithHomebrew).toHaveBeenCalledWith();
    expect(steps.sshSigning.configureSshSigning).toHaveBeenCalledWith();
    expect(steps.linux.installLinuxTools).not.toHaveBeenCalled();
  });

  it("installs the Linux tools instead of the Homebrew ones, then verifies SSH signatures", async () => {
    expect.hasAssertions();

    const steps = await createSteps("linux");

    await steps.service.installSoftware();

    expect(steps.linux.installLinuxTools).toHaveBeenCalledWith();
    expect(steps.sshSigning.configureSshSigning).toHaveBeenCalledWith();
    expect(steps.mac.installWithHomebrew).not.toHaveBeenCalled();
  });
});
