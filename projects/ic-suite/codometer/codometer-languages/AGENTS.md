# codometer-languages

Language parsers and comment analyzers across TypeScript, JSON, Markdown, Python, and SQL for Codometer. It depends on `@codometer/configuration`, `@codometer/core`.

## Modules

- `languages/` — Runs every language analyzer over the discovered files (`LanguagesService`), over its submodules, one per language.
- `comments/` — The NestJS module that provides comment-length measurement (`CommentsModule`), at the top of `src/modules` for the template checks.
