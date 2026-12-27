import { NestFactory } from "@nestjs/core";

import type { NestApplicationOptions, Type } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Preview-mode context options so module discovery runs without instantiating providers. */
export const NESTJS_PREVIEW_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> =
  {
    abortOnError: false,
    logger: false,
    preview: true,
  };

/** Framework modules skipped by name, since NestJS versions differ. */
export const NESTJS_PROJECT_IGNORED_MODULES: RegExp[] = [
  /^ConfigHostModule$/,
  /^ConfigLoadedModule$/,
  /^InternalCoreModule$/,
  /^SyntheticRootModule$/,
  /^TypeOrmCoreModule$/,
];

/** Also skipped for a synthetic root, which is scaffolding. */
export const NESTJS_PROJECT_SYNTHETIC_IGNORED_MODULES: RegExp[] = [
  /^ConfigModule$/,
];

/** The class behind a module, narrower than NestJS types it. */
export const classOf = (module: {
  readonly metatype: Type<unknown>;
}): Type<unknown> => module.metatype;

/** A factory of this package's own: the shared one starts nothing for a project being loaded. */
export const createNestFactory = (): typeof NestFactory =>
  Reflect.construct(NestFactory.constructor, []) as typeof NestFactory;
