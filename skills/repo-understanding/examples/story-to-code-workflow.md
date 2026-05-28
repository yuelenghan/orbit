# Story to code workflow

Use this pattern when a future Story-driven automation skill needs repository understanding before it edits code.

1. Load the Jira Story and capture Story text, AC, and comments.
2. If design context is thin, read the relevant Confluence page.
3. Run `refresh` on the target repository.
4. Run `search` with Story text plus AC terms.
5. Run `explain` on the top 1-3 hits.
6. Design and apply the code change in the business repository.
7. Run `diff-impact` before local verification and PR creation.

This example intentionally keeps Jira, Confluence, implementation, and PR actions outside the `repo-understanding` skill itself.
