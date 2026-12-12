import { randomUUID } from "node:crypto";

import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { Inject, Injectable, Optional } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DataSource } from "typeorm";

import {
  postgresConnection,
  postgresDataSourceOptions,
  postgresEnvironmentKeys,
} from "@codebase/persistence";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import {
  connectionString,
  guardPoolErrors,
  withConfigMetadata,
} from "./checkpointer.utilities";

import type {
  CheckpointerConfiguration,
  CheckpointerModuleOptions,
  ThreadStart,
} from "./checkpointer.types";
import type { PostgresConnection } from "@codebase/persistence";
import type { OnModuleDestroy } from "@nestjs/common";

/**
 * Owns the one `PostgresSaver` an application's graphs checkpoint into, built
 * from its `<PROJECT>_POSTGRES_*` variables, set up once on first use and
 * closed on shutdown. Also hands out new threads and the SQL access the thread
 * history needs.
 */
@Injectable()
export class CheckpointerService implements OnModuleDestroy {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CHECKPOINTER_OPTIONS)
    @Optional()
    private readonly options: CheckpointerModuleOptions | undefined,
    @Inject(ConfigService)
    private readonly configuration: CheckpointerConfiguration,
  ) {}

  // 🔐 Private Fields

  private opened: PostgresSaver | undefined;

  private queries: DataSource | undefined;

  private ready: Promise<PostgresSaver> | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The options `forRoot` provides. Optional only so the bare module still
   * boots; using it without them throws.
   */
  private checkpointerOptions(): CheckpointerModuleOptions {
    if (this.options === undefined) {
      throw new Error(
        "CheckpointerService has no options: import CheckpointerModule.forRoot({ project }) rather than CheckpointerModule.",
      );
    }

    return this.options;
  }

  /** Connects the saver and creates its tables; a failed setup closes the connection again. */
  private async open(): Promise<PostgresSaver> {
    const connection = this.connection();
    const saver = withConfigMetadata(
      guardPoolErrors(
        PostgresSaver.fromConnString(connectionString(connection), {
          schema: connection.schema,
        }),
      ),
    );

    try {
      await saver.setup();
    } catch (error) {
      await saver.end();
      throw error;
    }

    this.opened = saver;

    return saver;
  }

  // 🌎 Public Methods

  /** Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables. */
  connection(): PostgresConnection {
    const { project } = this.checkpointerOptions();

    return postgresConnection({
      environment: Object.fromEntries(
        postgresEnvironmentKeys(project).map((key) => [
          key,
          this.configuration.get(key),
        ]),
      ),
      project,
    });
  }

  /** Closes the saver's and the queries' connections, whichever were opened. */
  async onModuleDestroy(): Promise<void> {
    await this.opened?.end();

    if (this.queries?.isInitialized === true) {
      await this.queries.destroy();
    }
  }

  /** Runs SQL against the project's database, opening the connection on first use. */
  async query<Row>(text: string, parameters: unknown[]): Promise<Row[]> {
    this.queries ??= new DataSource(
      postgresDataSourceOptions(this.connection(), {
        entities: [],
        migrations: [],
      }),
    );

    if (!this.queries.isInitialized) {
      await this.queries.initialize();
    }

    return this.queries.query<Row[]>(text, parameters);
  }

  /** The saver, set up on the first call. */
  async saver(): Promise<PostgresSaver> {
    this.ready ??= this.open();

    try {
      return await this.ready;
    } catch (error) {
      this.ready = undefined;
      throw error;
    }
  }

  /** A new thread: a UUID unless given, and the config that saves a graph under it with `metadata` on every checkpoint. */
  startThread(
    metadata: Record<string, unknown>,
    threadId: string = randomUUID(),
  ): ThreadStart {
    return {
      configuration: { configurable: { thread_id: threadId }, metadata },
      threadId,
    };
  }
}
