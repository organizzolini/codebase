import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../model/model.constants";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { DefineCoinagesService } from "./define-coinages.service";

import type { Model } from "../../../../../model/model.types";

describe(DefineCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DefineCoinagesService, {
      mocks: [DataSource, RecordCoinagesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(DefineCoinagesService);
  });
});
