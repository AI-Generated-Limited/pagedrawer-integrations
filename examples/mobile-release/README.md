# Publish a mobile app’s privacy and support pages without a separate hosting project

If your coding agent has helped build an app, the store can still ask for URLs when all you have is Markdown. This example takes two reviewed documents, publishes them on one PageDrawer workspace and checks a later revision at the same address. You can use an existing website instead if you already have one.

**Start offline.** From this repository’s root, with Node.js 22 or later, run the following command. No installation, network, login or key is needed.

```sh
node examples/mobile-release/release.mjs
node examples/mobile-release/verify.mjs
```

The second command recomputes the benchmark summary and checks continuity of the archived addresses. It does not fetch them. The publishing demo checks two synthetic pages, a same-address edit, duplicate creation, a declined change and a stale revision. The small in-memory transport simulates the API contract. It is separate from the Worker measurements below. Inspect [the source](release.mjs) first. Keep real app documents out of this repository.

## What a real release looked like

Ai Generated Limited operates both Putcue and PageDrawer. We published [Putcue privacy](https://putcue.pagedrawer.com/privacy) and [Putcue support](https://putcue.pagedrawer.com/support) with REST. We used our existing company grant. The links stayed the same when we clarified iPhone behavior, added Android guidance and explained portable backups. The last edit explains why a forgotten export password cannot be recovered. The owner reviewed the changes and the publisher checked both existing versions before writing. See [the dated signed-out observations](putcue.json) and [release guide](https://pagedrawer.com/mobile-app-release). This is a first-party example. The copy belongs to this app. Never reuse it as your own policy.

## 1 · Prepare and authorize

1. Check the build, permissions, SDKs, off-device processing and store disclosures. Have the owner approve the content, app, workspace, slugs and public destination. Include contact details appropriate to your market. Use the [checklist](CHECKLIST.md).
2. If a private grant exists, check `GET /api/credential` or MCP `get_credential_info`. Reuse the right workspace. Otherwise the owner [signs in](https://pagedrawer.com/), verifies their email, accepts the agreements and creates the workspace. Save the returned origin exactly. The example deliberately leaves workspace creation to the owner.
3. Alternatively, a publisher with explicit owner authorization and `workspaces:create` can use `POST /api/workspaces` or MCP `create_workspace`. For a named approval send the exact `brand` and `approval_id` pair from `workspace_approvals`. For the any-name policy pair the authorized new name with one unused ID from `workspace_creation.approval_ids`. Inspect actual state after uncertainty and reuse only that pair. Never nominate a different app, accept terms for the owner or spend a second approval on a retry. Recheck the grant.
4. For this example give a named key **pages:read** and **pages:write** on this workspace only. A grant can affect other documents in the workspace. The owner configures `PAGEDRAWER_TOKEN` through a local secret manager. Keep keys, codes and sessions out of chat, commits, arguments and logs. Check expiry and revoke unused access. Never run with a key in an untrusted checkout.
5. Check [live limits](https://pagedrawer.com/api/pricing) and [plans](https://pagedrawer.com/pricing.html). Free includes one workspace and ten published resources. Two pages fit if two slots are available. Launch costs USD 4.99 per year for three workspaces and 50 shared resources, at most 20 per workspace. Eligibility and matching billing and card country apply in the UK, Hong Kong, Australia, New Zealand and Singapore. Do not initiate a purchase automatically. No custom domains.

## 2 · Create your two pages

Prepare two local UTF-8 files outside the repository, each starting with `# Your title`, a blank line and the full approved Markdown body. Use a separate trusted terminal because review displays both versions. Set `APP` to the exact owner-approved workspace name. These commands **write publicly** only after interactive confirmation. Run them individually after owner approval, never as part of the offline demo. Putcue is blocked as a target.

```sh
node examples/mobile-release/release.mjs --live create "$APP" privacy "$HOME/approved/Privacy.md"
```

Check the first response and the rendered page before moving to support.

```sh
node examples/mobile-release/release.mjs --live create "$APP" support "$HOME/approved/Support.md"
```

The client verifies the grant and reads `/api/workspaces/{brand}/pages/{slug}`. Only a missing source permits a create attempt. It sends a JSON object with `title` and `content` by PUT with `If-None-Match: *`. Each document commits separately. If one succeeds and the other stops, preserve the successful one. The [REST reference](../../docs/publishing.md) includes the underlying requests.

## 3 · Verify before entering a store field

The example checks the returned preferred address against the approved workspace, rereads the authenticated source exactly and makes a separate anonymous HTML request with redirects disabled. Its title check alone cannot confirm all rendered Markdown. Open each link in a signed-out mobile browser and compare the full app name, text, links and contact details. Record the exact URLs and date alongside the release. Recheck from the store fields and inside the app.

PageDrawer publishes resources without a default expiry. A key expiring is different from a published link expiring. Keep backups. The [service terms](https://pagedrawer.com/legal.html) describe possible restrictions and interruptions. Hosting does not guarantee store acceptance.

## 4 · Review an update without moving the page

Edit the approved local policy. Show the owner the full difference including deletions. Keep the same workspace and slug. Confirm that the displayed source matches the revision reviewed, then approve the replacement in the terminal.

```sh
node examples/mobile-release/release.mjs --live edit "$APP" privacy "$HOME/approved/Privacy.md"
```

The client uses the **authenticated source ETag** in `If-Match`. Verify the new paragraph at the original URL. Retain the old Markdown privately. If restoration is needed, review that old text as another full replacement against the latest source. Do not reuse an old ETag.

|Observation|Safe next step|
|---|---|
|No key, HTTP 401 or 403|Stop. Ask the owner to check expiry, scopes and the exact app grant privately.|
|Existing page on create, missing source on edit or HTTP 412|Stop. Read the correct source, reconcile it with the approved text and get fresh approval. Never remove the condition.|
|HTTP 400 or 413|Review the Markdown and JSON limits against [OpenAPI](https://pagedrawer.com/openapi.json). Preserve the full source.|
|HTTP 402 or a resource limit|Stop and show the owner the current allowance. Do not switch workspaces or purchase anything.|
|Timeout, 429, 503 or incomplete verification|Honor Retry-After. Inspect saved state first. If the source is correct, wait and check the anonymous view again. Never blindly repeat a PUT.|
|Successful source check but wrong public text|Pause submission, verify the returned host, wait for cache refresh and review the rendered copy again.|

Prefer conditional REST for multiple writers. Standard MCP `publish_page` replaces the whole source without a revision condition. Use it only for an explicitly approved complete replacement when that risk is acceptable. See the [agent handoff](AGENT.md).

## What was measured

[Benchmark JSON](benchmark.json) includes every PD-AGENT-001 synthetic phase, measured times, actions and anonymous fixture reads. Five runs per path used separate local state. A local build of the accepted Worker with simulated mail and SQLite handled REST and MCP. Git pushed to a local bare repository. Folder copied static files. Both static paths used a local asset handler. Each tested the same privacy, support, landing and seller-file work, subsequent privacy edit and second-app attempt. Static hosts were local mappings. They do not prove provider quotas or remote deployment.

- REST and MCP each verified the first page and the same-address edit in 5/5 runs. Free denied all ten second workspaces. A synthetic active Launch continuation succeeded in 10/10.
- Setup includes simulated owner steps only for PageDrawer. First starts with access. Cold sums setup and first for each run. Pack adds three resources. Return reconnects and edits. Second times a new app attempt, including time to refusal. Entitled excludes payment and prior grant setup.
- Times are local milliseconds. Actions count requests or local file, process and serving operations depending on the path. Reads count verified anonymous fixture URLs. No real sign-in waits, provider rollout or external account setup were measured. Do not use these numbers to rank hosted speed.

The offline demo reproduces the decision steps. The benchmark records a separate private test harness. Historical public addresses can be inspected today, but their earlier contents cannot be reconstructed from a current page alone.
