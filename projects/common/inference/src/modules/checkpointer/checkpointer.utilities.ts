import { FRAMEWORK_METADATA_PATTERN } from "./checkpointer.constants";

import type { PoolEmitter } from "./checkpointer.types";
import type { PostgresConnection } from "@codebase/persistence";
import type { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

// 🌎 Public Functions

/** The connection as a Postgres address; the login is escaped for the address. */
export function connectionString(connection: PostgresConnection): string {
  const login = `${encodeURIComponent(connection.username)}:${encodeURIComponent(connection.password)}`;

  return `postgresql://${login}@${connection.host}:${String(connection.port)}/${encodeURIComponent(connection.database)}`;
}

/** Keeps idle pool errors from crashing the process when Postgres closes a connection. */
export function guardPoolErrors(saver: PostgresSaver): PostgresSaver {
  const pool = poolEmitterOf(saver);

  if (pool?.listenerCount("error") === 0) {
    pool.on("error", () => {});
  }

  return saver;
}

/** Makes the saver keep the config's metadata on every checkpoint, so threads can be found by it; LangGraph.js does not copy it. */
export function withConfigMetadata(saver: PostgresSaver): PostgresSaver {
  const put = saver.put.bind(saver);

  saver.put = async (...parameters: Parameters<PostgresSaver["put"]>) => {
    const [config, checkpoint, metadata, versions] = parameters;

    return put(
      config,
      checkpoint,
      {
        ...Object.fromEntries(
          Object.entries(config.metadata ?? {}).filter(
            ([key]) => !FRAMEWORK_METADATA_PATTERN.test(key),
          ),
        ),
        ...metadata,
      },
      versions,
    );
  };

  return saver;
}

// 🔏 Private Functions

/** Whether a value exposes the `pg.Pool` event methods. */
function isPoolEmitter(value: unknown): value is PoolEmitter {
  return (
    typeof value === "object" &&
    value !== null &&
    "listenerCount" in value &&
    typeof value.listenerCount === "function" &&
    "on" in value &&
    typeof value.on === "function"
  );
}

/** Reads a saver's `pg.Pool` emitter when present. */
function poolEmitterOf(saver: object): PoolEmitter | undefined {
  if ("pool" in saver && isPoolEmitter(saver.pool)) {
    return saver.pool;
  }

  return undefined;
}
