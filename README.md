# Publish and maintain public documents from a coding agent

PageDrawer turns Markdown into a public page and serves text or JSON files from a workspace hostname. Keep the same URL as you ship updates. No site build or domain purchase is required.

## Release a mobile app without setting up a site

[Run the two-page example offline](examples/mobile-release/README.md). Start with approved privacy and support Markdown. Check the public links, then update the same address with a reviewed revision. The example includes [Putcue’s first-party release record](examples/mobile-release/putcue.json) and a [store checklist](examples/mobile-release/CHECKLIST.md). Ai Generated Limited operates both products.

Live writes require owner authorization and a private workspace key. Published pages have no default expiry. Keep source copies and check the [service terms](https://pagedrawer.com/legal.html). Use REST for conditional edits. The standard MCP publish tool can replace the whole page.

## Choose a workflow

- **Release notes or documentation** — [connect Codex or Claude Code](docs/clients.md), read the existing source with `list_pages` and publish approved Markdown with `publish_page`. [First publication and next release](https://pagedrawer.com/publish-with-mcp)
- **App Store or Google Play submission** — [prepare privacy and support links and check AdMob’s app-ads.txt requirements](https://pagedrawer.com/mobile-app-release). Hosting cannot guarantee verification or store approval.
- **CI or concurrent editors** — [publish a raw JSON file or update a document with REST](docs/publishing.md). Use `If-None-Match: *` for a new resource and `If-Match` with the reviewed source ETag for an edit. MCP publication can replace existing content.

## Access and limits

The founder signs in at [PageDrawer](https://pagedrawer.com/), verifies their email, accepts the agreements and creates a workspace. MCP initialization and tool discovery are anonymous. Check the privately configured credential first with GET /api/credential or MCP get_credential_info. Confirm the intended application, workspace and required scopes. Reuse a suitable key. Ask the owner for only the missing grant or setup. Never substitute another application’s workspace. Only the owner accepts agreements. If the app has no workspace, confirm its exact name with the owner. Only proceed if inspection reports workspaces:create. Use the exact pair in workspace_approvals for named approvals. For workspace_creation.policy=any, choose a new brand for the intended app and one unused approval_id from workspace_creation.approval_ids. Send only brand and approval_id to POST /api/workspaces or MCP create_workspace. Retry the identical pair. Each successful creation consumes one approval. Verify the allocated workspace_origin and recheck grants. Otherwise ask the owner for approval in Agent Access or direct setup. Stop on conflicts or quota exhaustion. Never request secrets or OTPs in chat. Return preferred_url (fallback url) after anonymous verification. [Keep credentials private](docs/clients.md#credential-handling). Confirm the returned URL without sending the key.

Free is available worldwide with **one workspace and ten published resources**. Launch is **USD $4.99 annually** for three workspaces and fifty shared resources, with a maximum of twenty per workspace. Individuals and businesses in the United Kingdom, Hong Kong, Australia, New Zealand and Singapore can use Checkout subject to eligibility, including matching supported billing and card countries. Alternate URLs count once. Existing authorized edits can continue at the publication limit. Check [current plans](https://pagedrawer.com/pricing.html) and `billing_enabled` in [live availability](https://pagedrawer.com/api/pricing) before suggesting an upgrade.

## Optional first-party skills

Review the [PageDrawer publishing skill](SKILL.md) or [mobile release skill](skills/pagedrawer-mobile-release/SKILL.md) and follow [project installation](docs/clients.md#optional-project-skills). Skills supply instructions. You configure access separately. You can also use [plain text instructions](https://pagedrawer.com/agent-instructions.txt).

[Documentation](https://pagedrawer.com/docs) · [OpenAPI](https://pagedrawer.com/openapi.json) · [MCP server card](https://pagedrawer.com/mcp/server-card) · [Integration examples](docs/publishing.md)
