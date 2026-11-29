/** A class NestJS can construct, such as a module or a resolver. */
export type Class = abstract new (...arguments_: never[]) => unknown;

/** A module in `imports`: a class or a dynamic module. */
export type ModuleReference = Class | { imports?: unknown[]; module: Class };
