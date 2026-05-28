# Codex Automation Template

Use this template in a recurring Codex automation:

```text
Use the `change-implementation` skill.

Inputs:
- ROOT_DIR=/path/to/workspace/sample-org
- JQL=assignee = currentUser() AND status = "Ready For Dev" ORDER BY priority DESC
- MODE=implement
- DEFAULT_BRANCH_CANDIDATES=master,main,develop
- MAX_ITEMS_PER_RUN=3
- MAX_ITERATIONS_PER_ITEM=3
- MAX_RUNTIME_PER_ITEM_MIN=120

Tasks:
1. Load tracked issue state under ~/.config/change-implementation/, re-read each tracked issue in Jira, and continue only when refreshed Jira facts still support the same repo-local work.
2. Query Jira with JQL and read each new item's details and comments.
3. Discover repositories only under ROOT_DIR.
4. Map each item to exactly one repository conservatively.
5. For Story-like items, use Confluence only when Jira context is thin.
6. Run repo-understanding before the first patch cycle and diff-impact before final verification.
7. Reuse one branch codex/<issue-key-lower> and one open PR per issue.
8. Carry Bitbucket default reviewers into every new PR.
9. Follow Jenkins only when the remote verification path is already known.
10. Return implementation, blocked, and next-action summaries in concise Chinese.
```
