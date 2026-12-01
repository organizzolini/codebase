import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { KubeconfigCommand } from "./kubeconfig.command";
import { KubeconfigService } from "./kubeconfig.service";

describe(KubeconfigCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(KubeconfigCommand, {
      mocks: [KubeconfigService],
    });

    expect(instance).toBeInstanceOf(KubeconfigCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(KubeconfigCommand, {
      mocks: [KubeconfigService],
    });
  });

  it("downloads the kubeconfig when it runs", async () => {
    const kubeconfig = createMock<KubeconfigService>();
    const { module } = await buildTestingModule(KubeconfigCommand, {
      providers: [{ provide: KubeconfigService, useValue: kubeconfig }],
    });

    const subject = await module.resolve(KubeconfigCommand);

    await subject.run();

    expect(kubeconfig.downloadKubeconfig).toHaveBeenCalledWith();
  });
});
