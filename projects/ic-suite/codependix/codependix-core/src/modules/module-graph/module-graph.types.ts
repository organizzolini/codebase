// 🏷️ Types

import type { Type } from "@nestjs/common";

/** A module's class, or its name where the tree holds no class. */
export type ModuleIdentity = string | Type<unknown>;
