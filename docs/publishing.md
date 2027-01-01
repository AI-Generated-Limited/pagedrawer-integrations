# Publish a resource

For an app release, try the [privacy and support walkthrough](../examples/mobile-release/README.md) and [agent handoff](../examples/mobile-release/AGENT.md). It runs offline by default. Use your own approved copy and workspace for any authorized publication.

Check the privately configured credential first with GET /api/credential or MCP get_credential_info. Confirm the intended application, workspace and required scopes. Reuse a suitable key. Ask the owner for only the missing grant or setup. Never substitute another application’s workspace. Only the owner accepts agreements. If the app has no workspace, confirm its exact name with the owner. Only proceed if inspection reports workspaces:create. Use the exact pair in workspace_approvals for named approvals. For workspace_creation.policy=any, choose a new brand for the intended app and one unused approval_id from workspace_creation.approval_ids. Send only brand and approval_id to POST /api/workspaces or MCP create_workspace. Retry the identical pair. Each successful creation consumes one approval. Verify the allocated workspace_origin and recheck grants. Otherwise ask the owner for approval in Agent Access or direct setup. Stop on conflicts or quota exhaustion. Never request secrets or OTPs in chat. Return preferred_url (fallback url) after anonymous verification.

The examples use placeholders for a workspace you own and a founder-authorized key already present in your shell. Run publication commands only when you intend the supplied content to become public. These curl snippets use a pipe to keep the bearer header out of curl's command-line arguments.

## REST

Replace `your-workspace` with your workspace name. Use a key with `pages:read` and `pages:write` for the full walkthrough. Disable shell tracing. The first two commands create new resources and stop on an existing address.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl -q --silent --show-error --fail-with-body --request PUT \
    --header @- --header 'If-None-Match: *' --header 'Content-Type: application/json' \
    'https://pagedrawer.com/api/workspaces/your-workspace/pages/release-notes' \
    --data-binary '{"title":"Release notes","content":"# Release notes\n\nInitial version."}'
```

For a plain-text or JSON file, supply the raw file contents as a string.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl -q --silent --show-error --fail-with-body --request PUT \
    --header @- --header 'If-None-Match: *' --header 'Content-Type: application/json' \
    'https://pagedrawer.com/api/workspaces/your-workspace/resources/catalog.json' \
    --data-binary '{"content":"{\"version\":1}"}'
```

## Edit a reviewed revision

Read the authenticated source, including response headers. Review the title and content against your intended edit. The public HTML response cannot provide a source revision.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl -q --fail-with-body --silent --show-error --include --header @- \
    'https://pagedrawer.com/api/workspaces/your-workspace/pages/release-notes'
```

Copy the exact quoted ETag from a successful GET into the header below, including both double quotes. Only run the replacement when you intend to publish the complete new source. Stop if the tag is missing.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl -q --silent --show-error --fail-with-body --request PUT \
    --header @- --header 'Content-Type: application/json' \
    --header 'If-Match: "pd-REPLACE_WITH_REVIEWED_REVISION"' \
    'https://pagedrawer.com/api/workspaces/your-workspace/pages/release-notes' \
    --data-binary '{"title":"Release notes","content":"## 1.1\n\nAdded search.\n\n## 1.0\n\nInitial version."}'
```

Use the same authenticated GET and conditional PUT on the file URL under `/api/workspaces/your-workspace/resources/` with only `content` in its body. A 412 means the address or revision conflicts. Reread, reconcile and obtain approval for the new diff. Never retry without the condition. Successful creates and updates return 200. Check the returned public URL without credentials and allow up to 60 seconds for cached edits.

## MCP over Streamable HTTP

Use native tool discovery in your client. To inspect the wire protocol, run these anonymous messages in order.

```sh
pd_mcp() {
  curl -q --silent --show-error --fail-with-body 'https://pagedrawer.com/mcp' \
    --header 'User-Agent: PageDrawer-Integration-Example/1.0' \
    --header 'Accept: application/json, text/event-stream' \
    --header 'Content-Type: application/json' \
    --header 'MCP-Protocol-Version: 2025-03-26' \
    --data-binary "$1"
}

pd_mcp '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"pagedrawer-example","version":"1.0"}}}'
pd_mcp '{"jsonrpc":"2.0","method":"notifications/initialized"}'
pd_mcp '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

This is an alternative to the REST example. It can **replace** release-notes, including edits above. Use `list_pages` with the same brand and slug to inspect the source and get specific approval for the full replacement first. Use conditional REST for conflict protection.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl -q --silent --show-error --fail-with-body 'https://pagedrawer.com/mcp' \
    --header @- --header 'User-Agent: PageDrawer-Integration-Example/1.0' \
    --header 'Accept: application/json, text/event-stream' \
    --header 'Content-Type: application/json' \
    --header 'MCP-Protocol-Version: 2025-03-26' \
    --data-binary '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"publish_page","arguments":{"brand":"your-workspace","slug":"release-notes","title":"Release notes","content":"# Release notes\n\nInitial version."}}}'
```

For files, use `publish_resource` with `brand`, `kind` and a `content` string. Inspect `list_resources` by brand and kind before writing. Check JSON-RPC errors and MCP `result.isError`. A successful HTTP envelope can contain a tool error in `result.content[0].text`. Verify the returned public URL in an anonymous browser or with an anonymous GET.

## Formats and limits

- Markdown articles render as safe HTML and keep stable URLs.
- Publish lowercase single-segment `.txt` and valid `.json` files on the workspace hostname. Custom files are limited to 32,768 UTF-8 bytes. Supported standard kinds include `app-ads`, `ads`, `robots`, `llms` and `security`. Validate third-party platform compatibility separately.
- Worldwide Free allows one workspace and ten total published resources. Launch allows three workspaces and fifty shared resources at USD $4.99 annually. Each workspace has a separate twenty-resource technical cap. Launch is available to eligible individuals and businesses in the United Kingdom, Hong Kong, Australia, New Zealand and Singapore, subject to matching supported billing and card countries and owner checks. Existing authorized edits still work at capacity. Market availability and Checkout state are published at [pricing](https://pagedrawer.com/api/pricing).

| Error | Recovery |
|---|---|
| 401/403 | Check the owner session or scope, workspace, expiry and revocation of the key. An edge 403/Error 1010 occurs before application authorization. |
| 402 `workspace_allowance_reached` / `upgrade_required` | Stop and ask the owner. Never replace unrelated content to bypass a limit. |
| 412 | Review the latest authenticated source and intended change. |
| 409 `workspace_quota` | Check independent workspace storage or technical limits. |
| 429 `rate_limited`, `workspace_rate`, `budget_exhausted` | Honor Retry-After or positive `retry_after`. Use bounded backoff. |
| 503 `admission_unavailable`, `budget_unavailable`, `concurrency_exhausted`, `public_backend_unavailable`, `restricted` | Check the retry hint, operating mode and whether the exact write committed before trying again. |

[Canonical publishing and recovery guide](https://pagedrawer.com/llms.txt) · [OpenAPI](https://pagedrawer.com/openapi.json)
