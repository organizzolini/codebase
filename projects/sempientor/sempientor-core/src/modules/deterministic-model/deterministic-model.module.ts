import { Module } from "@nestjs/common";

import { MODEL } from "../model/model.constants";

import { DETERMINISTIC_MODEL_OPTIONS } from "./deterministic-model.constants";
import { DeterministicModelService } from "./deterministic-model.service";

import type { DeterministicModelOptions } from "./deterministic-model.types";
import type { DynamicModule } from "@nestjs/common";

/**
 * Binds the model contract to the deterministic model, which never reaches a
 * network, for tests; `register` sets its dimensions and captured responses.
 */
@Module({
  controllers: [],
  exports: [DeterministicModelService, MODEL],
  imports: [],
  providers: [
    DeterministicModelService,
    { provide: MODEL, useExisting: DeterministicModelService },
  ],
})
export class DeterministicModelModule {
  /** Adds the options the deterministic model reads. */
  static register(options: DeterministicModelOptions = {}): DynamicModule {
    return {
      module: DeterministicModelModule,
      providers: [{ provide: DETERMINISTIC_MODEL_OPTIONS, useValue: options }],
    };
  }
}
