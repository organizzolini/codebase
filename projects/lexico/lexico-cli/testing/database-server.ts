import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { connect, createServer } from "node:net";

import { LEXICO_DATABASE_MIGRATIONS } from "@codebase/lexico-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import type { Socket } from "node:net";

/** A test database that can be killed and started again. */
export interface DatabaseServer {
  /** Its `LEXICO_POSTGRES_*`, which stay true across restarts. */
  environment: Record<string, string>;
  /** Kills the server, so connections are lost and new ones refused. */
  kill: () => void;
  /** Starts it again, resolving once it takes connections. */
  restart: () => Promise<void>;
  /** Removes it for good. */
  stop: () => Promise<void>;
}

/**
 * A migrated container behind a proxy on one port, as a cluster Service
 * keeps one address: Docker gives a restarted container another port.
 */
export async function startDatabaseServer(): Promise<DatabaseServer> {
  const container = await startPostgresContainer({
    migrations: [...LEXICO_DATABASE_MIGRATIONS],
    project: "lexico",
  });
  const { host } = container.connection;
  let { port } = container.connection;
  const sockets = new Set<Socket>();
  const proxy = createServer((client) => {
    const server = connect(port, host);
    for (const [socket, other] of [
      [client, server],
      [server, client],
    ] as const) {
      sockets.add(socket);
      socket.on("error", () => other.destroy());
      socket.on("close", () => {
        sockets.delete(socket);
        other.destroy();
      });
      socket.pipe(other);
    }
  });

  const listen = async (address: number): Promise<number> => {
    proxy.listen(address, "127.0.0.1");
    await once(proxy, "listening");
    const bound = proxy.address();
    if (bound === null || typeof bound === "string") {
      throw new Error("The proxy is not listening on a port");
    }
    return bound.port;
  };
  const listening = await listen(0);

  const hangUp = (): void => {
    if (proxy.listening) proxy.close();
    for (const socket of sockets) socket.destroy();
  };

  const isReady = (): boolean => {
    try {
      docker("exec", container.id, "pg_isready", "--host=127.0.0.1");
      return true;
    } catch {
      return false;
    }
  };

  return {
    environment: {
      ...container.environment,
      LEXICO_POSTGRES_HOST: "127.0.0.1",
      LEXICO_POSTGRES_PORT: String(listening),
    },
    kill: (): void => {
      hangUp();
      docker("kill", container.id);
    },
    restart: async (): Promise<void> => {
      if (proxy.listening) return;
      docker("start", container.id);
      port = Number(/:(\d+)/.exec(docker("port", container.id, "5432"))?.[1]);
      while (!isReady()) {
        await new Promise((resolve) => {
          setTimeout(resolve, 100);
        });
      }
      await listen(listening);
    },
    stop: async (): Promise<void> => {
      hangUp();
      await container.stop();
    },
  };
}

/** Runs `docker` with these arguments and returns what it printed. */
function docker(...values: string[]): string {
  return execFileSync("docker", values, { encoding: "utf8", stdio: "pipe" });
}
