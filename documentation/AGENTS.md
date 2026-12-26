# documentation

Holds the repository's generated documentation and the settings agents read. It is a folder, not a project: the `configuration` project lints, formats, and spell-checks it.

## What it holds

- `openwiki/` — the generated pages, reached through the root `openwiki` symlink.
- `agents/` — the settings the vendored skills read: the issue tracker and OpenWiki.
- `codebase/` — the whole repository's callidescope, codependix, and codometer reports.

Plans and specs are issues and conventions are skills, so nothing else belongs here. Never hand-edit `openwiki/` or `codebase/`: update the wiki as [`agents/openwiki.md`](agents/openwiki.md) says, and regenerate the reports with their Nx targets.
