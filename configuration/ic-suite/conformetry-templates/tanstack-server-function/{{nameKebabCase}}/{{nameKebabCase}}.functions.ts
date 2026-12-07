{{! A GET reads for a route loader; a POST writes for a component, which calls it through useServerFn and then invalidates the router. Logic that outgrows a handler moves to a utilities file, so a unit test can run it without the Start runtime. }}
import { createServerFn as createServerFunction } from "@tanstack/react-start";

import {
  get{{namePascalCase}}InputSchema,
  post{{namePascalCase}}InputSchema,
} from "./{{nameKebabCase}}.constants";

import type { {{namePascalCase}} } from "./{{nameKebabCase}}.types";

// 🛰️ Server Functions

/**
 * Reads one {{nameCamelCase}} record, for a route loader.
 */
export const get{{namePascalCase}} = createServerFunction({ method: "GET" })
  .validator(get{{namePascalCase}}InputSchema)
  .handler(({ data }): {{namePascalCase}} => {
    // TODO: Read the record from its data source.
    return { id: data.id, title: "" };
  });

/**
 * Writes one {{nameCamelCase}} record, for a component through useServerFn.
 */
export const post{{namePascalCase}} = createServerFunction({ method: "POST" })
  .validator(post{{namePascalCase}}InputSchema)
  .handler(({ data }): {{namePascalCase}} => {
    // TODO: Write the record to its data source.
    return { id: data.id, title: data.title };
  });
