# Safety Rules

These rules apply to ALL Orbit skills. Read this file before executing any workflow.

Before resolving the first stop boundary, read only the Missing-Input Stop Rule section of this file; the remaining sections apply after the boundary is resolved.

## Missing-Input Stop Rule

When the current phase or execution path is still missing required user inputs, stop and ask for them before running reads or writes that depend on those inputs.

Prompt shape rules:
- ask in one plain-text message
- ask only for the smallest still-missing set for the current phase or path
- keep the prompt short; do not reprint the full input table
- defer optional fields and later-phase fields until that path is actually entered
- if the user's natural-language request already gives a value clearly enough to use, treat that field as resolved instead of asking them to restate it

If a skill needs a different first-turn boundary, it may tighten the stop order or the exact fields to ask for, but it should still keep only the scenario-specific field list and exception in its own `SKILL.md`.

Skill-specific Critical Prompt-Shape Override / Critical first-turn boundary rules sections take precedence over the shared Missing-Input Stop Rule for the fields they name. For all other fields, the shared rule still applies.

## Trigger-Only Validation Mode

If the user explicitly says the current request is only a skill trigger test, or explicitly forbids shell commands and remote calls for the current check, stay in prompt-level validation mode only.

Rules:

- Do not run provider discovery commands, `config get`, or any other CLI command.
- If the user forbids shell commands for the current check, do not run any shell command at all, including local inspection commands such as `pwd`, `sed`, `cat`, `rg`, or similar probes.
- Do not reread local skill files, reference docs, report files, or workspace files through shell during trigger-only validation. The active skill contract is already the source of truth for missing-input collection.
- Do not invoke UI or discovery tools such as `computer-use`, `browser`, `list_mcp_resources`, `list_mcp_resource_templates`, `list_apps`, `get_app_state`, app inspection, or similar host-side probing.
- Treat the current host session, the already matched scenario skill, and the installed sibling skill list already exposed by the host as the working context.
- Do not treat a missing visible `Skill` tool, slash command, skill registry, or host entry as a missing input or blocker. In trigger-only validation, the already matched scenario is the route proof.
- Ask only for the missing business inputs required by the current skill, current phase, and current route.
- Do not ask the user to restate host platform, skill name, trigger entry path, report language, or generic success criteria.
- Treat trigger-only validation as a contract check only. Do not ask for execution-time artifacts or policy preferences such as offline snapshots, raw issue lists, source excerpts, review packets, statistical lenses, schedule cadence, or completion definitions unless the current skill explicitly marks them as required inputs for the current phase and route.
- Defer provider-specific preflight and remote reads until the user wants execution beyond trigger validation.

## Host Session Boundary

If the current request is already running inside a host-triggered skill session, stay inside that session.

Rules:

- Treat the current session as the active host route proof. Do not try to prove the same route again by starting another host session.
- Do not launch nested host invocations such as `codex exec`, `codex review`, `claude`, `gemini`, or similar wrappers from inside a playbook skill run unless the user explicitly asked to spawn a separate detached run.
- Do not run host-entry audit commands such as `codex exec --help`, `which codex`, or similar discovery probes just to reconfirm that the host path exists.
- Do not create a second host-level wrapper to write the same report or to re-run the same scenario inside itself. Use the current session plus provider CLIs and local files only.
- If the user explicitly requires validation through a host path, satisfy that by entering through the host path once, then execute the matched scenario in-process. Nested host self-invocation is a failure mode, not extra validation.

## Preflight Configuration Check

Before starting any workflow, resolve the provider for each capability needed in the current run and verify only those providers.

### Provider discovery

#### CLI Discovery

Each provider skill is installed as a sibling skill directory. Resolve the current scenario skill directory first, then use it to resolve the selected provider skill and its launcher or script path.

1. Resolve the current scenario skill directory for this session. Treat `<CURRENT_SKILL_DIR>` below as a documentation placeholder, not a guaranteed environment variable.
   - If the host already exposes the installed skill directory, use it.
   - Otherwise check common workspace installs such as `.claude/skills/<current-skill>/` or `.Codex/skills/<current-skill>/`.
2. Resolve the selected provider skill as a sibling directory:
   - macOS / Linux: `<CURRENT_SKILL_DIR>/../<provider>/`
   - Windows: `<CURRENT_SKILL_DIR>\..\<provider>`
3. Resolve the selected provider launcher or script path from that provider directory:
   - normal packaged launchers: `<PROVIDER_DIR>/bin/<provider>` on macOS / Linux, `<PROVIDER_DIR>\bin\<provider>.cmd` on Windows
   - Fortify carve-out on macOS / Linux: use `bash "<PROVIDER_DIR>/bin/fortify"` as the reusable command form instead of invoking `<PROVIDER_DIR>/bin/fortify` directly, because extracted packages may lose executable bits
   - script-based providers: use the documented script path from that provider skill instead of assuming `bin/`
4. If the selected provider skill directory or launcher/script path cannot be resolved, STOP and tell the user which sibling skill must be installed.

Use the installed sibling skill set as the runtime configuration.

**Path substitution rule:** after resolving a real launcher, script path, or shell command form, use that real command form for all later commands in the workflow. When later instructions show bare commands such as `jira config get` or `fortify query issues`, substitute the resolved real command form instead of the bare name. For Fortify on macOS / Linux, that means `bash "<PROVIDER_DIR>/bin/fortify"` rather than invoking `<PROVIDER_DIR>/bin/fortify` directly.

### Provider resolution

Apply the rules in `provider-resolution.md`:

- `Required`: stop on 0 providers, use 1 provider, ask on multiple
- `Optional`: continue in degraded mode on 0 providers
- `One of`: choose the named route or named route set; if a scenario explicitly allows concurrent routes and this run already selected one, use it, otherwise ask when multiple routes are valid

### Configuration verification

After provider resolution, run the selected providers' configuration checks only.

For each selected provider:

- if the provider documents `Config check: none`, skip configuration verification for that provider
- otherwise run the provider's `config get` command using the resolved real path

Treat the provider as unconfigured if the configuration check errors, returns a config error code, or shows no usable URL/token for the chosen route.

If any selected providers are unconfigured, STOP before starting the workflow. Collect all missing or unusable provider configurations first, then prompt once for the required values and guide the user through the provider-specific `config set` commands in a single batch:

```
jira config set --base-url <JIRA_BASE_URL> --token <PAT>
bitbucket config set --base-url <BITBUCKET_BASE_URL> --token <PAT>
github config get
github config set --base-url <GITHUB_BASE_URL> --token <PAT>
gitlab config set --base-url <GITLAB_BASE_URL> --token <PAT>
github-issue config set --base-url <GITHUB_BASE_URL> --token <PAT>
github-workflow config set --base-url <GITHUB_BASE_URL> --token <PAT>
confluence config set --base-url <CONFLUENCE_BASE_URL> --token <PAT>
obsidian config set --vault-path <VAULT_PATH>
jenkins config set --base-url <JENKINS_BASE_URL> --user <USER> --token <API_TOKEN>
fortify config set --ssc-url <SSC_URL> --ssc-token <SSC_TOKEN>
sonarqube config set --base-url <SONARQUBE_BASE_URL> --token <PAT>
```

Rules:

- Never print, echo, or repeat PAT / API / SSC token values in output
- Do not require configuration for providers that are not selected for the chosen route
- After any `config set`, rerun `config get` before proceeding
- If the user already pasted Fortify or SonarQube credentials in the conversation, run the matching `config set` command yourself before retrying the read
- Providers with built-in defaults or `Config check: none` routes are exempt from `config get`
- For read-side inventory, prefer the least-privileged documented command path that can answer the question. Do not start with admin-only reads when normal search or analysis commands are sufficient.

## Write Confirmation Protocol

All write operations MUST follow this sequence:

1. **Display first** — show the full content that will be written (tracker ticket body, docs content body, PR description text) to the user
2. **Wait for confirmation** — do NOT proceed until the user explicitly confirms
3. **Execute** — only after confirmation, run the write command
4. **Report result** — show the created/updated resource (key, URL, page ID)
5. **On 403 or 404** — STOP immediately. Do not retry. Report the error to the user with the exact command that failed

Write operations include:
- `jira issue create` / `jira issue update` / `jira issue delete`
- `jira issue assign`
- `jira issue transition apply`
- `jira issue comment add` / `jira issue comment update` / `jira issue comment delete`
- `github-issue issue create` / `github-issue issue update`
- `github-issue issue assign`
- `confluence page create` / `confluence page update` / `confluence page delete`
- `confluence comment create` / `confluence comment reply` / `confluence comment update` / `confluence comment delete`
- `obsidian content create` / `obsidian content update` / `obsidian content label-add`
- `bitbucket pr create` / `bitbucket pr update` / `bitbucket pr merge` / `bitbucket pr decline`
- `bitbucket pr comment` / `bitbucket pr review-comment` / `bitbucket pr reply-comment`
- `bitbucket pr approve` / `bitbucket pr resolve-thread` / `bitbucket pr unresolve-thread`
- `bitbucket repo file-upsert`
- `github pr create` / `github pr update`
- `github pr comment` / `github pr review-comment`
- `github pr approve`
- `gitlab pr create` / `gitlab pr update`
- `gitlab pr comment` / `gitlab pr review-comment`
- `gitlab pr approve`
- `github-workflow job build`

## Error Stop Rules

- **403 / 404 on write**: STOP immediately. Do not retry. Report the error to the user with the exact command that failed. Likely cause: insufficient permissions or wrong resource ID.
- **403 / 404 on read**: do not blindly retry the same read. If a documented lower-privilege alternative can answer the same question, switch to it once and continue while reporting the limitation. If no documented alternative exists, stop that route and report the exact command that failed.
- **Empty query results**: Do NOT proceed with empty data. Inform the user what was searched and what came back empty. Offer a fallback (e.g., "Sprint has no issues — verify the Sprint ID" or "No matching bugs found — try a different label or date range").

## Isolated Validation HOME

When the current run is using an isolated `HOME` (for example under `skill-test/report/.../home`), treat `HOME/.config` as the only allowed config root.

Rules:
- Do not inspect, copy, or infer config from another `HOME` or the real user profile.
- If a required CLI config is missing under the isolated `HOME`, stop immediately with only that CLI's config stop message. Do not widen the config search or fall back to another `HOME`.
- When later-phase CLIs become required and are unconfigured under the isolated `HOME`, stop at that stage instead of inspecting another `HOME`.

## Deduplication Before Create

Before creating any Jira ticket, search for existing tickets with similar summary + labels:

```
jira issue search --jql "project = <PROJECT> AND labels = <LABEL> AND summary ~ '<keyword>'" --max-results 5
```

If a match is found, show the existing ticket to the user instead of creating a duplicate. Only create if the user confirms no match exists.

## Deduplication Before Docs Writeback

Before creating docs content on the selected docs provider, search for existing content with the same logical key or title.
Current Confluence example:

```
confluence search content --cql "title ~ '<keyword>' AND space = '<SPACE>'" --type page --limit 5
```

If the selected docs provider is Confluence and a matching page is found:
1. Fetch the existing page with version info: `confluence page get --id <PAGE_ID> --expand version`
2. Show the existing page to the user and ask: **update the existing page** or **create a new page**?
3. If **update**: use `confluence page update --id <PAGE_ID> --title "<title>" --body "<HTML>" --version <current_version + 1>` (version = existing page version number + 1), then set `TARGET_PAGE_ID = <PAGE_ID>` for any same-run follow-up page actions
4. If **create new**: proceed with `confluence page create` as normal, then set `TARGET_PAGE_ID = <NEW_PAGE_ID>` for any same-run follow-up page actions

Only skip directly to the provider-specific create command if the search returns no matches.

For follow-up page actions in the same workflow — labels, comments, attachments, watches, or properties — operate on `TARGET_PAGE_ID` instead of duplicating separate create/update page-id variables.
