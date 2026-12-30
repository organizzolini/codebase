import { ConsoleLogger, Module } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { describeCommandMain } from "./command-main.utilities";

import type { CommandFactoryStandIn } from "./command-main.types";

/** Stands in for `LoggerService`, which keeps where its logs go. */
class SampleLogger extends ConsoleLogger {
  public static readonly writesToStandardError = true;
}

@Module({})
class SampleModule {}

const commandFactory = {
  run: vi.fn<CommandFactoryStandIn["run"]>(),
};

/** A main file with just enough in it for every check to pass. */
async function importMain(): Promise<void> {
  const logger = new SampleLogger("CommandFactory");

  await commandFactory.run(SampleModule, {
    bufferLogs: true,
    logger,
    serviceErrorHandler: (error) => {
      process.exitCode = 1;
      logger.error("💥 Failed", error.stack, { message: error.message });
    },
  });
}

describeCommandMain({
  commandFactory,
  importMain,
  logsToStandardError: true,
  rootModuleName: SampleModule.name,
});

describe(describeCommandMain, () => {
  it("registers its checks against a main file that meets them", () => {
    expect(describeCommandMain).toBeTypeOf("function");
  });
});
