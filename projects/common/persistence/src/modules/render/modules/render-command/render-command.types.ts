// 🏷️ Types

import type { GraphDrawing } from "../../render.types";
import type { GraphEdgeKind } from "../render-entities/render-entities.types";
import type { CommandRunner } from "nest-commander";

/** The commander command a runner is handed, whose help it configures. */
export type RenderCommandCommander = Parameters<CommandRunner["setCommand"]>[0];

/** The edge entity a command draws, and how. */
export interface RenderCommandDrawing {
  /** The command's name, which an entity of another kind is told to use. */
  readonly command: string;
  /** The entity's decorator, as a dry run names it. */
  readonly decorator: string;
  readonly direction: GraphDrawing["direction"];
  /** The edge kinds the command draws. */
  readonly kinds: readonly GraphEdgeKind[];
}

/** The part of a commander option that orders it in the help. */
export interface RenderCommandHelpOption {
  /** The long flag, such as `--limit`; `--help` for the help option. */
  readonly long?: string;
}
