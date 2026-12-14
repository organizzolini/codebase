import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { LanguagesModule } from "./languages.module";
import { LanguagesService } from "./languages.service";
import { JsonComparisonModule } from "./modules/json-comparison/json-comparison.module";
import { JsonModule } from "./modules/json/json.module";
import { JupyterModule } from "./modules/jupyter/jupyter.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";
import { PythonBridgeModule } from "./modules/python-bridge/python-bridge.module";
import { PythonModule } from "./modules/python/python.module";
import { TextModule } from "./modules/text/text.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";

const LANGUAGE_MODULES = [
  JsonComparisonModule,
  JsonModule,
  JupyterModule,
  MarkdownModule,
  PythonBridgeModule,
  PythonModule,
  TextModule,
  TypescriptModule,
];

describe(LanguagesModule, () => {
  it("exports and provides LanguagesService", () => {
    expectModuleExports(LanguagesModule, LanguagesService);
    expectModuleProvides(LanguagesModule, LanguagesService);
  });

  it("imports and re-exports every language module", () => {
    expectModuleImports(LanguagesModule, ...LANGUAGE_MODULES);
    expectModuleExports(LanguagesModule, ...LANGUAGE_MODULES);
  });
});
