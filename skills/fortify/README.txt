Fortify distributable skill

Install:
1. Copy the `fortify/` directory into the skill install location used by your agent.
2. Treat that copied directory as `${FORTIFY_SKILL_DIR}` in the packaged docs and command examples.
3. On macOS/Linux, prefer `bash "${FORTIFY_SKILL_DIR}/bin/fortify" ...` so startup still works if zip extraction drops execute bits.

Usage:
- macOS/Linux: `bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get`
- macOS/Linux structured query: `bash "${FORTIFY_SKILL_DIR}/bin/fortify" query issues --application-name "demo-app" --version "1.0.0" --output json`
- Windows: `${FORTIFY_SKILL_DIR}\bin\fortify.cmd config get`
- Windows structured query: `${FORTIFY_SKILL_DIR}\bin\fortify.cmd query issues --application-name "demo-app" --version "1.0.0" --output json`
- On `darwin-arm64`, `darwin-x64`, and `win32-x64`, the launcher reuses a compatible system Node first and otherwise downloads the packaged Node version into a local cache.
- On `darwin-arm64`, `darwin-x64`, and `win32-x64`, the launcher reuses a compatible system Java first, falls back to a bundled JRE only for old packages, and otherwise downloads the configured Java runtime when no compatible system Java is present.
- For query and passthrough commands, the launcher also downloads the official `fcli.jar` release asset into the local cache when the jar is not already available.

Verification:
- Run `bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get` after installation.
- Run `bash "${FORTIFY_SKILL_DIR}/bin/fortify" fcli -- --help` to confirm the packaged launcher can reach the selected Java runtime, selected Node runtime, and the cached `fcli.jar`.
- On Windows, run `${FORTIFY_SKILL_DIR}\bin\fortify.cmd config get` and `${FORTIFY_SKILL_DIR}\bin\fortify.cmd fcli -- --help` for the same checks.
- The published package bootstraps Node, Java, and the official `fcli.jar` on `darwin-arm64`, `darwin-x64`, and `win32-x64` when compatible local prerequisites are unavailable and does not require separate Node, Java, Python, or Fortify installs on those platforms.

Packaging notes:
- Keep `SKILL.md` focused on agent behavior and operating boundaries.
- Keep supporting files under `references/` and `examples/` distributed together with the skill.
