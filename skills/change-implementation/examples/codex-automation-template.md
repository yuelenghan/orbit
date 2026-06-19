# Codex Automation Template

Use this template in a recurring Codex automation:

```text
Use the `change-implementation` skill.

Inputs:
- ROOT_DIR=/path/to/workspace
- JQL=assignee = currentUser() AND status = "Ready For Dev" ORDER BY priority DESC
- MODE=implement
- DEFAULT_BRANCH_CANDIDATES=master,main,develop
- DELIVERY_MODE=multi-repo
- SUBAGENT_MODE=auto
- MAX_ITEMS_PER_RUN=3
- MAX_ITERATIONS_PER_ITEM=3
- MAX_RUNTIME_PER_ITEM_MIN=120
- MAX_REPOS_PER_ITEM=3
- MAX_ACTIVE_REPO_WORKERS=2

Tasks:
1. Load tracked issue state under ~/.config/change-implementation/, re-read each tracked issue in Jira, and continue only when refreshed Jira facts still support the same repo-local work.
2. Query Jira with JQL and read each new item's details and comments.
3. Discover repositories only under ROOT_DIR.
4. Decompose each item conservatively into one or more repository-local work units only when DELIVERY_MODE allows it, and stop as `CROSS_REPO_CHANGE` when the repository set would exceed MAX_REPOS_PER_ITEM.
5. Apply `dependency_overrides` and persist explicit per-repository `dependsOn` edges only when ordering is truly required.
6. For Story-like items, use the docs provider only when tracker context is thin.
7. Run repo-understanding before the first patch cycle and diff-impact before final verification for each repository child.
8. When SUBAGENT_MODE=auto, batch ready repo workers up to MAX_ACTIVE_REPO_WORKERS and respect `dependsOn`; when SUBAGENT_MODE=off or worker dispatch is unavailable, run the same ready queue sequentially.
9. Reuse one branch and one PR per repository child.
10. Carry selected repo-provider reviewer enhancements into every new PR when available.
11. Follow CI only when the remote verification path is already known for that repository child.
12. Return one issue-root summary plus per-repository next actions in concise Chinese, and emit `PARTIAL_USER_REVIEW` when some PRs are ready while others remain blocked.
```
