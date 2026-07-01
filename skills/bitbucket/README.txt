Bitbucket distributable skill

Install:
1. Copy the `bitbucket/` directory into the skill install location used by your agent.
2. Treat that copied directory as `${BITBUCKET_SKILL_DIR}` in the packaged docs and command examples. This token is a documentation placeholder, not an environment variable guaranteed to be exported by every host.
3. Ensure Unix launchers keep executable permissions.

Usage:
- macOS/Linux: `${BITBUCKET_SKILL_DIR}/bin/bitbucket <command>`
- Windows: `${BITBUCKET_SKILL_DIR}\bin\bitbucket.cmd <command>`
- The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`).
- If no compatible system runtime is available, the launcher downloads and caches the required Node runtime on first use.
- Supported bootstrap targets: `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, `win32-x64`.

Verification:
- Run `./bin/bitbucket version` and `./bin/bitbucket doctor` after installation or when diagnosing runtime issues.
- On Windows, run `.\bin\bitbucket.cmd version` and `.\bin\bitbucket.cmd doctor` for the same purpose.
- For normal task execution, use the shortest task-specific command path instead of starting with diagnostics.
- Use `BITBUCKET_RUNTIME_BASE_URL` to override the default runtime mirror when a different mirror source is required.

Packaging notes:
- Keep `SKILL.md` focused on agent behavior and operating boundaries.
- Keep this README focused on installation and local verification.
- Ensure supporting files under `references/` and `examples/` are distributed together with the skill.
