GitHub distributable skill

Install:
1. Copy the `github/` directory into the skill install location used by your agent.
2. Treat that copied directory as `${GITHUB_SKILL_DIR}` in packaged docs and examples.
3. Ensure Unix launchers keep executable permissions.

Usage:
- macOS/Linux: `${GITHUB_SKILL_DIR}/bin/github <command>`
- Windows: `${GITHUB_SKILL_DIR}\bin\github.cmd <command>`
- The launcher reuses compatible system Node (>=20), otherwise bootstraps cached runtime.

Verification:
- Run `./bin/github version` and `./bin/github doctor` after installation.
- Use `GITHUB_RUNTIME_BASE_URL` to override runtime mirror when required.
