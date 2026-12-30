import type { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";
import type { NestFactory } from "@nestjs/core";

// 🏷️ Types

/** What sets one API's bootstrap apart from another's. */
export interface ApiBootstrapOptions {
  /** The API's root module, which provides `ApiBootstrapService`. */
  applicationModule: Parameters<typeof NestFactory.create>[0];
  /** CORS options beyond the allowed origins. */
  corsOptions?: Pick<CorsOptions, "maxAge">;
  /** The origins a browser may call from. */
  corsOrigins: string[];
  /** The port Kubernetes probes. */
  lightshipPort: number;
  /** The port GraphQL is served on. */
  port: number;
}
