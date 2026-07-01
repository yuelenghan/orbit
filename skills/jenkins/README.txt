jenkins distributable skill

Install:
1. Copy the `jenkins/` directory into the skill install location used by your agent.
2. Treat that copied directory as `${JENKINS_SKILL_DIR}` in the packaged docs and command examples. This token is a documentation placeholder, not an environment variable guaranteed to be exported by every host.
3. Ensure Unix launchers keep executable permissions.

Usage:
- macOS/Linux: `${JENKINS_SKILL_DIR}/bin/jenkins <command>`
- Windows: `${JENKINS_SKILL_DIR}\bin\jenkins.cmd <command>`
- The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`).
- If no compatible system runtime is available, the launcher downloads and caches the required Node runtime on first use.
- Supported bootstrap targets: `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, `win32-x64`.

First-run configuration:
- Check whether Jenkins config already exists with `./bin/jenkins config get`.
- If config is missing, run `./bin/jenkins config set --base-url <URL> --user <USER> --token <API_TOKEN>`.
- The launcher persists config at `~/.config/jenkins-cli/config.json`, matching the Bitbucket skill pattern `~/.config/bitbucket-cli/config.json`.
- After `config set`, rerun `./bin/jenkins config get` before the first `job`, `build`, `queue`, or `system` command.
- When config state is unknown, do not run `config get` and business commands in parallel.

Verification:
- Run `./bin/jenkins version` and `./bin/jenkins doctor` after installation or when diagnosing runtime issues.
- On Windows, run `.\bin\jenkins.cmd version` and `.\bin\jenkins.cmd doctor` for the same purpose.
- For normal task execution, use the shortest task-specific command path instead of starting with diagnostics.
- Use `JENKINS_RUNTIME_BASE_URL` to override the default runtime mirror when a different mirror source is required.

Packaging notes:
- Keep `SKILL.md` focused on agent behavior and operating boundaries.
- Keep this README focused on installation and local verification.
- Ensure supporting files under `references/` and `examples/` are distributed together with the skill.
