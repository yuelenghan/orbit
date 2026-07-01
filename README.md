# Orbit

**Orbit is an open-source repository of reusable skills for AI agents and agent-driven engineering workflows.**

**Orbit 是一个面向 AI 智能体及智能体驱动工程流程的开源可复用 skill 仓库。**

It packages workflow skills, repository analysis skills, review skills, and tool-integrated automation in a layout that can be installed all at once or selected skill-by-skill.

它将工作流 skill、仓库分析 skill、审查 skill 和工具集成自动化打包在一起，可以整体安装，也可以按 skill 单独安装。

## What Orbit is / Orbit 是什么

Orbit is a repository of reusable skills designed to extend AI agents with structured engineering workflows. It focuses on repository understanding, review, delivery workflows, security and quality flows, and integrations with external tools.

Orbit 是一个可复用 skill 仓库，旨在用结构化的工程流程扩展 AI 智能体能力。它聚焦于仓库理解、代码审查、交付流程、安全与质量流程，以及与外部工具的集成。

Rather than being a hosted service or a standalone DevOps platform, Orbit is a collection of installable skills and supporting references for agent-driven engineering work.

Orbit 不是托管服务，也不是独立的 DevOps 平台，而是一组可安装的 skill 与配套参考文档，服务于智能体驱动的工程工作。

## Who this is for / 适用人群

Orbit is for teams and individuals extending AI agents with reusable skills for repository understanding, review, delivery workflows, and tool-integrated automation.

Orbit 适合希望用可复用 skill 扩展 AI 智能体的团队与个人，覆盖仓库理解、代码审查、交付流程和工具集成自动化。

It is designed to work well with agent hosts such as Claude Code, Codex, OpenCode, OpenClaw, and similar environments that support installable or host-routed skills.

它兼容 Claude Code、Codex、OpenCode、OpenClaw 等支持可安装或宿主路由 skill 的智能体宿主环境。

## Core capabilities / 核心能力

Orbit currently focuses on / Orbit 当前聚焦于：

- workflow routing and orchestration — 工作流路由与编排
- repository understanding and change analysis — 仓库理解与变更分析
- code review and implementation guidance — 代码审查与实现指引
- delivery planning and metrics workflows — 交付规划与指标流程
- security and quality remediation flows — 安全与质量修复流程
- packaged integrations for Jira, Bitbucket, GitHub, GitLab, GitHub Issue, GitHub Workflow, Jenkins, Confluence, Obsidian, SonarQube, and Fortify — 对 Jira、Bitbucket、GitHub、GitLab、GitHub Issue、GitHub Workflow、Jenkins、Confluence、Obsidian、SonarQube、Fortify 的打包集成

## Installation / 安装

### Install via plugin marketplace / 通过 plugin marketplace 安装

Orbit ships native plugin metadata for several agent hosts. Prefer this when your host supports it.

Orbit 为多个智能体宿主提供了原生 plugin 元数据,宿主支持时优先用这种方式。

**Claude Code**

```text
/plugin marketplace add https://github.com/yuelenghan/orbit.git
/plugin install orbit@orbit
/reload-plugins
```

Skills are then invoked through the plugin namespace, e.g. `/orbit:using-orbit`.

**Codex**

```bash
codex plugin marketplace add https://github.com/yuelenghan/orbit.git --sparse .agents/plugins
```

Restart Codex, open Plugins, and install `orbit` from the `Orbit` marketplace. Update later with:

```bash
codex plugin marketplace upgrade orbit
```

**Copilot CLI**

```bash
copilot plugin marketplace add https://github.com/yuelenghan/orbit.git
copilot plugin install orbit@orbit
```

Or install directly without registering a marketplace first:

```bash
copilot plugin install https://github.com/yuelenghan/orbit.git
```

Update later with `copilot plugin update orbit@orbit`, and list installed plugins with `copilot plugin list`.

**OpenClaw**

OpenClaw loads skills as `SKILL.md` folders under its workspace, so copy the skill directories in:

```bash
mkdir -p ~/.openclaw/workspace/skills && cp -R skills/* ~/.openclaw/workspace/skills/
```

```powershell
# PowerShell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.openclaw\workspace\skills" | Out-Null
Copy-Item -Recurse -Force .\skills\* "$env:USERPROFILE\.openclaw\workspace\skills\"
```

Orbit's `SKILL.md` skills are already OpenClaw-compatible. Skills that need env vars or binaries can later declare them via the `metadata.openclaw` frontmatter block per the OpenClaw skill-format reference.

### Install all skills / 安装全部 skill

If you want the simplest setup, copy the entire `skills/` directory into your host skill installation location.

如果想要最简单的配置，把整个 `skills/` 目录复制到你的宿主 skill 安装位置即可。

```bash
# Clone / 克隆
git clone https://github.com/yuelenghan/orbit.git
cd orbit

# Claude Code (project-scoped / 项目级)
mkdir -p .claude/skills && cp -R skills/* .claude/skills/

# Or user-scoped / 或用户级
mkdir -p ~/.claude/skills && cp -R skills/* ~/.claude/skills/

# Codex
mkdir -p ~/.codex/skills && cp -R skills/* ~/.codex/skills/
```

```powershell
# PowerShell
git clone https://github.com/yuelenghan/orbit.git
Set-Location orbit

# Claude Code (project-scoped / 项目级)
New-Item -ItemType Directory -Force ".claude\skills" | Out-Null
Copy-Item -Recurse -Force .\skills\* ".claude\skills\"

# Or user-scoped / 或用户级
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force .\skills\* "$env:USERPROFILE\.claude\skills\"

# Codex
New-Item -ItemType Directory -Force "$env:USERPROFILE\.codex\skills" | Out-Null
Copy-Item -Recurse -Force .\skills\* "$env:USERPROFILE\.codex\skills\"
```

### Install selected skills / 安装部分 skill

If you only need part of Orbit, copy only the specific skill directories you want from `skills/`.

如果只需要 Orbit 的一部分，从 `skills/` 中复制你想要的 skill 目录即可。

```bash
mkdir -p ~/.claude/skills
cp -R skills/change-implementation skills/repo-understanding ~/.claude/skills/
```

```powershell
# PowerShell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force .\skills\change-implementation, .\skills\repo-understanding "$env:USERPROFILE\.claude\skills\"
```

Each skill directory includes its own `SKILL.md`. Some skills also include additional runtime notes, license files, or attribution notices where needed.

每个 skill 目录都包含自己的 `SKILL.md`。部分 skill 还附带运行时说明、许可证文件或归属声明。

## Skill catalog / Skill 目录

### Workflow orchestration / 工作流编排
- `using-orbit`
- `change-implementation`
- `gate-remediation`

### Engineering context / 工程上下文
- `repo-understanding`
- `code-review`

### Delivery workflows / 交付流程
- `sprint-kickoff`
- `delivery-metrics`
- `knowledge-capture`

### Release and operations workflows / 发布与运维流程
- `release-orchestration`
- `deployment-verification`
- `incident-response`
- `monitor-check`

### Security and quality / 安全与质量
- `security-fix-guide`
- `pentest`
- `api-pentest`
- `network-pentest`
- `cloud-pentest`
- `sonarqube`
- `fortify`

### Tool integrations / 工具集成
- `jira`
- `bitbucket`
- `github`
- `gitlab`
- `github-issue`
- `github-workflow`
- `jenkins`
- `confluence`
- `obsidian`

## Repository structure / 仓库结构

- `skills/` — installable skills and supporting references — 可安装的 skill 与配套参考文档
- `LICENSES/` — third-party license texts and attribution materials used by imported or adapted skills — 引入或改编的第三方 skill 的许可证文本与归属材料

## Maintainer entry points / 维护者入口

Orbit has three authoring shapes / Orbit 有三种编写形态：
- scenario / workflow skills — 场景 / 工作流 skill
- packaged provider skills — 打包 provider skill
- the `repo-understanding` carve-out — `repo-understanding` 特例

If you are changing workflow behavior, start with `skills/using-orbit/SKILL.md` and the shared references under `skills/using-orbit/references/`.

若要修改工作流行为，从 `skills/using-orbit/SKILL.md` 与 `skills/using-orbit/references/` 下的共享参考文档入手。

If you are changing a packaged provider skill, start with that skill's `SKILL.md`, `README.txt`, and `references/commands.md`.

若要修改打包 provider skill，从该 skill 的 `SKILL.md`、`README.txt` 与 `references/commands.md` 入手。

If you are changing repository-analysis behavior, start with `skills/repo-understanding/SKILL.md` and `skills/using-orbit/references/scenario-skill-shape.md`.

若要修改仓库分析行为，从 `skills/repo-understanding/SKILL.md` 与 `skills/using-orbit/references/scenario-skill-shape.md` 入手。

## Open-source status / 开源状态

Orbit has been prepared for public release with public examples and generalized documentation.

Orbit 已为公开发布做好准备，采用公开示例与通用化文档。

Orbit also includes a small number of adapted third-party skills with preserved attribution and license notices.

Orbit 还包含少量改编自第三方开源 skill 的内容，并保留了原始归属与许可证声明。

Some skills are still oriented toward enterprise-style engineering workflows, so you may need to adapt runtime configuration, credentials, and tool endpoints for your own environment.

部分 skill 仍偏向企业级工程流程，你可能需要根据自己的环境调整运行时配置、凭据与工具端点。

## What Orbit is not / Orbit 不是什么

- Orbit is not a hosted service. — Orbit 不是托管服务。
- Orbit is not a standalone DevOps platform. — Orbit 不是独立的 DevOps 平台。
- Orbit is a repository of reusable skills and supporting references for AI-agent workflows. — Orbit 是一个面向 AI 智能体流程的可复用 skill 与配套参考文档仓库。

## Contributing / 贡献

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for skill contribution expectations and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community standards.

欢迎提 issue 与 pull request。skill 贡献规范见 [CONTRIBUTING.md](CONTRIBUTING.md)，社区行为准则见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

If you are extending Orbit, prefer keeping new skills self-contained and documenting runtime assumptions inside the skill directory.

若要扩展 Orbit，建议保持新 skill 自包含，并在 skill 目录内记录运行时假设。

## Security / 安全

To report a security vulnerability, do **not** open a public issue. See [SECURITY.md](SECURITY.md) for private reporting channels.

若要报告安全漏洞，**不要**开公开 issue。私密报告渠道见 [SECURITY.md](SECURITY.md)。

## License / 许可证

Orbit is released under the [MIT License](LICENSE). A small number of adapted third-party skills retain their original license and attribution notices under `LICENSES/` and per-skill `LICENSES/NOTICE.txt` files.

Orbit 基于 [MIT License](LICENSE) 发布。少量改编自第三方开源 skill 的内容在 `LICENSES/` 与各 skill 的 `LICENSES/NOTICE.txt` 中保留原始许可证与归属声明。
