---
name: pagedrawer
description: Publish and update founder-approved Markdown, plain text and JSON at stable public PageDrawer URLs through REST or MCP.
license: MIT
---

# Publish with PageDrawer

1. Confirm the workspace, content, slug or filename, and permission to make it public. Prepare content locally while the founder sets up access.
2. Ask the founder to sign in, verify their own email, accept the agreements and create the workspace. Ask them to issue a workspace key through Agent Access and share it privately through the local environment. Leave the sign-in code, agreement and workspace creation to the founder.
3. Read [current availability](https://pagedrawer.com/api/pricing) and the [publishing guide](https://pagedrawer.com/llms.txt). If the MCP client is configured, use its current tools list and call `publish_page` for Markdown or `publish_resource` for TXT and valid JSON. With REST, use the matching PUT operation in [OpenAPI](https://pagedrawer.com/openapi.json).
4. On quota rejection, ask before replacing content. A requested edit uses the same slug or filename. Respect retry hints and check the intended resource before retrying an ambiguous result.
5. Fetch the returned public URL without authorization and report the verified URL. Keep workspace keys and personal information out of prompts, logs and public content. Direct any pricing questions to [current plans](https://pagedrawer.com/pricing.html).
