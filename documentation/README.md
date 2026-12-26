The repository's generated documentation and the settings agents read.

## Contents

| Folder      | What it holds                                                                       | Who writes it                                       |
| ----------- | ----------------------------------------------------------------------------------- | --------------------------------------------------- |
| `openwiki/` | The generated evidence index of the codebase, starting at `openwiki/quickstart.md`  | Claude Code, through [OpenWiki](agents/openwiki.md) |
| `agents/`   | Per-repository settings the vendored skills read: issue tracker, handoffs, OpenWiki | You                                                 |
| `codebase/` | The whole workspace's callidescope, codependix, and codometer reports               | Their Nx targets, never by hand                     |

Not here: plans and specs are issues, conventions are skills, and a decision worth keeping lives in the README or `AGENTS.md` of the project it shapes. Notes kept here go stale.
