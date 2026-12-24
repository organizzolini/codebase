# Error Handling

## Core Rules

- Validate untrusted input at the boundary with Zod: command-line arguments, environment, API payloads, files read from disk.
- Type caught errors as `unknown`, then narrow.
- Refuse input you cannot read, naming the part and what it takes. Returning `null` so the caller skips it answers a different question without saying so.
- Never swallow an error: handle it, log it with context and rethrow, or let it propagate.
- Prefer early returns over deep nesting.

## Validate at Boundaries

Declare the schema once, in the module's `*.constants.ts`, and derive the type from it in `*.types.ts` with `z.infer`. This repository is on Zod 4, so use its top-level string formats (`z.uuid()`, `z.email()`, `z.url()`), not the deprecated `z.string().uuid()` chain.

```ts
import { z } from "zod";

export const SEARCH_INPUT_SCHEMA = z.object({
  id: z.uuid(),
  limit: z.number().int().positive().optional(),
});

const input = SEARCH_INPUT_SCHEMA.parse(raw);
```

Use `parse` where invalid input should stop the program, and `safeParse` where the caller reports the failure itself.

An environment variable is input too, even one no visitor can reach. Parse it before it becomes an address, a path, or a command: CodeQL's scan here counts environment variables as user input, and fails the pull request with an alert such as "Server-side request forgery".

```ts
// ❌ WRONG
await fetch(process.env["LEXICO_API_URL"] ?? DEFAULT_LEXICO_API_URL);

// ✅ CORRECT
const url = z
  ._default(z.url({ protocol: /^https?$/u }), DEFAULT_LEXICO_API_URL)
  .parse(process.env["LEXICO_API_URL"]);
await fetch(url);
```

## Catch Clauses Use unknown

```ts
// ❌ WRONG
try {
  await fetchData();
} catch (error: any) {
  console.error(error.message);
}

// ✅ CORRECT
try {
  await fetchData();
} catch (error: unknown) {
  this.logger.error("📥 Failed fetching data", String(error), { url });
  throw error;
}
```

Report through the injected `LoggerService` from `@codebase/observability`, whose `error` takes a message, a trace, and a context object; reach for `console` only in code with no logger, such as a script's entry point. Narrow with `error instanceof Error` before reading `.message` or `.stack`.

## Open a File Before Checking It Exists

An existence check followed by an open is a race: the file can appear, vanish,
or be swapped for a link between the two calls, and CodeQL flags it. Open
first, and handle the missing file from the error's `code`.

```ts
// ❌ WRONG
if (!existsSync(filePath))
  mkdirSync(path.dirname(filePath), { recursive: true });
const descriptor = openSync(filePath, "a+");

// ✅ CORRECT
try {
  return openSync(filePath, "r+");
} catch (error) {
  const isMissing =
    error instanceof Error && "code" in error && error.code === "ENOENT";
  if (!isMissing) throw error;
}

mkdirSync(path.dirname(filePath), { recursive: true });
return openSync(filePath, "wx+");
```

`wx+` refuses a file created since, instead of writing through it.

## Retry with Backoff

Retry only an operation that can succeed on a second try — a rate-limited or flaky network call — and bound it. Look for an existing helper in the project first: lexico-cli's `backoffMilliseconds` honors a `Retry-After` header. A minimal bounded loop:

```ts
const MAXIMUM_ATTEMPTS = 4;
const BASE_DELAY_MILLISECONDS = 500;

for (let attempt = 1; ; attempt++) {
  try {
    return await fetchData();
  } catch (error: unknown) {
    if (attempt === MAXIMUM_ATTEMPTS) {
      throw error;
    }

    await setTimeout(BASE_DELAY_MILLISECONDS * 2 ** (attempt - 1));
  }
}
```

`setTimeout` here is the promise form from `node:timers/promises`.
