# Commands

Run these commands from `/path/to/workspace/orbit/.worktrees/repo-understanding` while developing this skill.

## Refresh

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/repo --mode full
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/repo --mode incremental
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/repo --mode semantic-only --annotations-file /tmp/semantic-annotations.json
```

## Search

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs search /path/to/repo "login token refresh timeout"
```

## Explain

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/repo src/auth/service.ts
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/repo src/auth/service.ts:refreshToken
```

## Diff impact

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs diff-impact /path/to/repo --base-ref origin/master
```

## Tests

```bash
node --test skills/repo-understanding/tests/repo-understanding.test.mjs
```
