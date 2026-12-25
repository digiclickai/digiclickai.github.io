# How the DigiClick site publishes

Edit pages in this repo only. A push to `main` updates both sites:

- **digiclickai.github.io**: GitHub Pages publishes the files as they are.
- **digiclickai.whop.site** (the one customers use): the `Publish to Whop` workflow builds the Whop copy, tests it, publishes it and checks the live site. If the live check fails, it puts the previous version back.

The bots' updates to `bots/record.json` do not trigger a publish. The Whop Bots page reads that file live from GitHub.

The workflow needs one repository secret, `WHOP_API_KEY`: a DigiClick Whop key limited to publishing the site. Without it, the workflow only builds and tests. Never put the key in a file.

To undo a change, revert its commit and push. The Versions tab in Whop also works in an emergency, but the next push replaces it.
