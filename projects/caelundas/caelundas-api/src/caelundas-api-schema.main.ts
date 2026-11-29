import { readFile, writeFile } from "node:fs/promises";

import { printApiSchema } from "./caelundas-api-schema.utilities";
import { CaelundasApiModule } from "./caelundas-api.module";

// `--output <file>` writes the schema there, and with `--check` compares it instead.
const arguments_ = process.argv.slice(2);
const output = arguments_[arguments_.indexOf("--output") + 1];
const shouldWrite = arguments_.includes("--output") && output !== undefined;

const schema = await printApiSchema(CaelundasApiModule);

if (!shouldWrite) {
  process.stdout.write(schema);
} else if (arguments_.includes("--check")) {
  const committed = await readFile(output, "utf8").catch(() => "");

  if (committed !== schema) {
    process.stderr.write(
      `${output} is stale: run the schema target with --configuration=write and commit it.\n`,
    );
    process.exitCode = 1;
  }
} else {
  await writeFile(output, schema);
}
