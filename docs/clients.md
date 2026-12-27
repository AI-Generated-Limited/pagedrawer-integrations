# Connect your coding agent

Check the privately configured credential first with GET /api/credential or MCP get_credential_info. Confirm the intended application, workspace and required scopes. Reuse a suitable key. Ask the owner for only the missing grant or setup. Never substitute another application’s workspace. Only the owner accepts agreements. If the app has no workspace, confirm its exact name with the owner. Only proceed if inspection reports workspaces:create. Use the exact pair in workspace_approvals for named approvals. For workspace_creation.policy=any, choose a new brand for the intended app and one unused approval_id from workspace_creation.approval_ids. Send only brand and approval_id to POST /api/workspaces or MCP create_workspace. Retry the identical pair. Each successful creation consumes one approval. Verify the allocated workspace_origin and recheck grants. Otherwise ask the owner for approval in Agent Access or direct setup. Stop on conflicts or quota exhaustion. Never request secrets or OTPs in chat. Return preferred_url (fallback url) after anonymous verification. Agents can discover tools without signing in. Workspace reads and writes require the founder-issued key.

## Codex

Set `PAGEDRAWER_TOKEN` in the environment of the process launching Codex using your existing local secret manager. Register the remote and start a fresh session.

```sh
codex mcp add pagedrawer --url https://pagedrawer.com/mcp --bearer-token-env-var PAGEDRAWER_TOKEN
```

If the name is already configured, edit that existing entry or replace it deliberately. In Codex configuration the equivalent entry, with an explicit client identification header, is:

```toml
[mcp_servers.pagedrawer]
url = "https://pagedrawer.com/mcp"
bearer_token_env_var = "PAGEDRAWER_TOKEN"
http_headers = { "User-Agent" = "PageDrawer-Codex-Integration/1.0" }
```

Use the native tools and retain any client approval prompts. To opt into the skill manually, review [SKILL.md](../SKILL.md) and put it under `.agents/skills/pagedrawer/` in your own project. [Codex MCP configuration](https://developers.openai.com/codex/mcp)

## Claude Code

For discovery only:

```sh
claude mcp add --transport http --scope user pagedrawer https://pagedrawer.com/mcp
```

For workspace access, use this entry in your project's `.mcp.json` with the same process environment variable. Configure one effective PageDrawer entry and restart or reconnect. Review the normal project MCP approval prompt.

```json
{
  "mcpServers": {
    "pagedrawer": {
      "type": "http",
      "url": "https://pagedrawer.com/mcp",
      "headers": {
        "Authorization": "Bearer ${PAGEDRAWER_TOKEN}",
        "User-Agent": "PageDrawer-Claude-Code-Integration/1.0"
      }
    }
  }
}
```

PageDrawer supports the documented remote HTTP and static bearer mechanism. For registry or client surfaces that require OAuth for protected tools, use direct configuration or REST. For no installation, use the [copyable instructions](https://pagedrawer.com/agent-instructions.txt). [Claude Code MCP configuration](https://code.claude.com/docs/en/mcp)

## Optional project skills

Choose the [document publishing skill](../SKILL.md) for release notes and document edits, or the [mobile release skill](../skills/pagedrawer-mobile-release/SKILL.md) for store URLs and seller files. Both are first-party PageDrawer instructions. Review the source at a trusted revision before copying it. Use a project you control and check for existing files first.

| Skill | Codex project destination | Claude Code project destination |
|---|---|---|
| Document publishing | `.agents/skills/pagedrawer/SKILL.md` | `.claude/skills/pagedrawer/SKILL.md` |
| Mobile release | `.agents/skills/pagedrawer-mobile-release/SKILL.md` | `.claude/skills/pagedrawer-mobile-release/SKILL.md` |

Copy only the chosen SKILL.md into the matching folder. Start a fresh session in the project and inspect `/skills` in Codex or the slash menu in Claude Code. You can explicitly select `$pagedrawer` in Codex or `/pagedrawer` in Claude Code. Remove your project copy to uninstall it. The skill does not configure a server, supply a key or grant permission to publish. Availability elsewhere depends on the client and installation.

[Codex skill locations](https://developers.openai.com/codex/skills) · [Claude Code skill locations](https://code.claude.com/docs/en/skills)

## Credential handling

- Use a founder-issued workspace key for the required publishing scope. Keep the actual key in your local secret manager and process environment. Store only the variable reference in configuration.
- Keep keys, email sign-in codes and browser sessions out of prompts, shell history, URLs, source control and HTTP debug logs. Never pass the publishing key to a third-party directory or proxy. Turn off shell tracing before running examples that read private variables.
- Verify published URLs without an authorization header. When rotating a key, reconnect with the replacement and revoke the old key in **Agent Access**.
- If Cloudflare returns Error 1010, identify your client with a descriptive User-Agent or use the public [server card](https://pagedrawer.com/mcp/server-card) and [REST setup](https://pagedrawer.com/docs). A User-Agent grants no workspace access.
