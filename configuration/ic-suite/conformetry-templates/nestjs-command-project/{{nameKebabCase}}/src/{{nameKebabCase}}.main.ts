import "reflect-metadata";

import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./{{nameKebabCase}}.constants";
import { {{namePascalCase}}Module } from "./{{nameKebabCase}}.module";

async function main(): Promise<void> {
  await CommandFactory.run({{namePascalCase}}Module, COMMAND_FACTORY_OPTIONS);
}

void main();
