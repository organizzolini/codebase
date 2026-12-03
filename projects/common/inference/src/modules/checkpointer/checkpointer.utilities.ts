import { FRAMEWORK_METADATA_PATTERN } from "./checkpointer.constants";

import type { PostgresConnection } from "@codebase/persistence";
import type { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

// 🌎 Utilities

/** The connection as a Postgres address; the login is escaped for the address. */
export function connectionString(connection: PostgresConnection): string {
  const login = `${encodeURIComponent(connection.username)}:${encodeURIComponent(connection.password)}`;

  return `postgresql://${login}@${connection.host}:${String(connection.port)}/${encodeURIComponent(connection.database)}`;
}

/**
 * Makes the saver keep the config's metadata on every checkpoint. LangGraph.js
 * hands `config.metadata` to `put` but does not copy it into the checkpoint's
 * metadata, which is where a thread is found again by what it is about.
 */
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
