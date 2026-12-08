import "reflect-metadata";

import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./{{nameKebabCase}}.constants";
import { {{namePascalCase}}Module } from "./{{nameKebabCase}}.module";

async function main(): Promise<void> {
  await CommandFactory.run({{namePascalCase}}Module, createCommandFactoryOptions());
}

void main();
