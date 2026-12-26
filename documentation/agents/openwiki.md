# OpenWiki

The wiki is updated by hand from Claude Code, through the integration OpenWiki
ships. Claude Code writes the pages, so it needs no API key. No scheduled job
refreshes it: a full update needs more requests in a day than OpenRouter's free
models allow.

## Update the wiki

Once per machine, install the command and connect it, then restart Claude Code:

```bash
npm install --global openwiki
openwiki integrations install claude
```

OpenWiki refuses a symlinked wiki directory, so for each update:

1. On a branch, put the real folder where the `openwiki` link is:

   ```bash
   rm openwiki && mv documentation/openwiki openwiki
   ```

2. Ask Claude Code: "Update this repository's OpenWiki for changes since its last
   successful run." If it stops partway, ask again: `openwiki/.run.json` holds the
   remaining pages, and the next session continues with them.
   Never ask it to initialize the wiki: that also writes a scheduled
   `.github/workflows/openwiki-update.yml`.
3. Put the folder and the link back, then open a pull request:

   ```bash
   mv openwiki documentation/openwiki && ln -s documentation/openwiki openwiki
   ```

`.openwikiignore` keeps `documentation/openwiki/` out of OpenWiki's own source
fingerprint, so its output never counts as a change to the repository.

If an update fails with "Cannot advance page coverage", delete
`.page-manifest.json` from the wiki folder and start again: OpenWiki then reviews
every page from the current source.
