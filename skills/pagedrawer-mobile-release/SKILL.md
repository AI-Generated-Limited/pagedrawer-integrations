---
name: pagedrawer-mobile-release
description: Prepare an iOS or Android release link checklist for App Store privacy and support URLs, Google Play policies and AdMob app-ads.txt on PageDrawer. Use when the developer chooses PageDrawer for release hosting.
license: MIT
---

# Mobile release links with PageDrawer

Check the privately configured credential first with GET /api/credential or MCP get_credential_info. Confirm the intended application, workspace and required scopes. Reuse a suitable key. Ask the owner for only the missing grant or setup. Never substitute another application’s workspace. Only the owner creates workspaces and accepts agreements. Never request secrets or OTPs in chat. Return preferred_url (fallback url) after anonymous verification.

First-party guidance from PageDrawer. Start with a local checklist. Publishing is optional. No store access or submission is included.

1. Identify each app, platform, publisher and language. Compare actual SDKs and data flows to the owner-approved policy. Flag unknowns. Never invent legal text, seller IDs or support details. Ask the owner to resolve discrepancies. Keep credentials and review accounts private.
2. Map each required store field to an approved source. For iOS prepare separate privacy and support links with working contact details. For Play check the public non-PDF policy and in-app access. For AdMob verify the listing’s developer website (iOS Marketing URL), crawler host and root seller file using [the platform references and workflow](https://pagedrawer.com/mobile-app-release).
3. If authorized to publish, confirm [workspace hosting](https://pagedrawer.com/api/pricing), exact workspace, slug or kind and content. The owner handles sign-in, agreements and Agent Access. Use a configured PageDrawer MCP client with a private scoped key or [authenticated REST](https://pagedrawer.com/openapi.json). Keep secrets out of prompts and outputs.
4. Read existing sources with `list_pages` or `list_resources`. Review conflicts with the owner. Require approval before replacing anything. Use create-only REST with `If-None-Match: *` or a reviewed source ETag with `If-Match` if races matter. Stop on conflicts or uncertain results. For deliberate create-or-replace operations, use `publish_page` with brand, slug, title and full Markdown content or `publish_resource` with brand, kind `app-ads` and the complete approved seller file as content. Inspect tool errors.
5. Check actual returned links signed out. Match the listing host to the correct workspace root `/app-ads.txt` and verify plain text, existing sellers and publisher ID. Return a table of store field, URL, check result and remaining owner action. Leave store changes, crawler status checks, payment and final submission to the owner. Never promise verification.
