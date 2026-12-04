# Publish a resource

The examples use placeholders for a workspace you own and a founder-authorized key already present in your shell. Run publication commands only when you intend the supplied content to become public. These curl snippets use a pipe to keep the bearer header out of curl's command-line arguments.

## REST

Replace `your-workspace` with your workspace name. Reusing the same slug updates the document at the same address.

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl --silent --show-error --fail-with-body --request PUT \
    --header @- --header 'Content-Type: application/json' \
    'https://pagedrawer.com/api/workspaces/your-workspace/pages/release-notes' \
    --data-binary '{"title":"Release notes","content":"# Release notes\n\nInitial version."}'
```

For a plain-text or JSON file:

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl --silent --show-error --fail-with-body --request PUT \
    --header @- --header 'Content-Type: application/json' \
    'https://pagedrawer.com/api/workspaces/your-workspace/resources/catalog.json' \
    --data-binary '{"content":"{\"version\":1}"}'
```

## MCP over Streamable HTTP

Use native tool discovery in your client. To inspect the wire protocol, run these anonymous messages in order:

```sh
pd_mcp() {
  curl --silent --show-error --fail-with-body 'https://pagedrawer.com/mcp' \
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

To publish with the scoped workspace key:

```sh
printf 'Authorization: Bearer %s\n' "$PAGEDRAWER_TOKEN" |
  curl --silent --show-error --fail-with-body 'https://pagedrawer.com/mcp' \
    --header @- --header 'User-Agent: PageDrawer-Integration-Example/1.0' \
    --header 'Accept: application/json, text/event-stream' \
    --header 'Content-Type: application/json' \
    --header 'MCP-Protocol-Version: 2025-03-26' \
    --data-binary '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"publish_page","arguments":{"brand":"your-workspace","slug":"release-notes","title":"Release notes","content":"# Release notes\n\nInitial version."}}}'
```

For files, use `publish_resource` with `brand`, `kind` and a `content` string. Check MCP `result.isError`. A successful HTTP envelope can contain a tool error in `result.content[0].text`. Verify the returned public URL in an anonymous browser or with an anonymous GET.

## Formats and limits

- Markdown articles render as safe HTML and keep stable URLs.
- Publish lowercase single-segment `.txt` and valid `.json` files on the workspace hostname. Custom files are limited to 32,768 UTF-8 bytes. Supported standard kinds include `app-ads`, `ads`, `robots`, `llms` and `security`. Validate third-party platform compatibility separately.
- Free allows one workspace and ten total published resources. Launch allows three workspaces and fifty shared resources at USD $4.99 annually when available. Each workspace has a separate twenty-resource technical cap. Paid and Checkout are disabled. Existing authorized edits still work at capacity. Market availability and Checkout state are published at [pricing](https://pagedrawer.com/api/pricing).

| Error | Recovery |
|---|---|
| 401/403 | Check the owner session or scope, workspace, expiry and revocation of the key. An edge 403/Error 1010 occurs before application authorization. |
| 402 `workspace_allowance_reached` / `upgrade_required` | Use an existing workspace or update an existing resource with approval. |
| 409 `workspace_quota` | Check independent workspace storage or technical limits. |
| 429 `rate_limited`, `workspace_rate`, `budget_exhausted` | Honor Retry-After or positive `retry_after`. Use bounded backoff. |
| 503 `admission_unavailable`, `budget_unavailable`, `concurrency_exhausted`, `public_backend_unavailable`, `restricted` | Check the retry hint, operating mode and whether the exact write committed before trying again. |

[Canonical publishing and recovery guide](https://pagedrawer.com/llms.txt) · [OpenAPI](https://pagedrawer.com/openapi.json)
