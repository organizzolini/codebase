// 🏷️ Types

import type { GraphEdgeKind } from "../render-entities/render-entities.types";
import type { CommandRunner } from "nest-commander";

/** The commander command a runner is handed, whose help it configures. */
export type RenderCommandCommander = Parameters<CommandRunner["setCommand"]>[0];

/** The edge entity a command draws. */
export interface RenderCommandEntity {
  /** The command's name, which an entity of another kind is told to use. */
  readonly command: string;
  /** The edge kinds the command draws. */
  readonly kinds: readonly GraphEdgeKind[];
}

/** The part of a commander option that orders it in the help. */
export interface RenderCommandHelpOption {
  /** The long flag, such as `--limit`; `--help` for the help option. */
  readonly long?: string;
}
