# Orbit

**Orbit is an open-source repository of reusable skills for AI agents and agent-driven engineering workflows.**

It packages workflow skills, repository analysis skills, review skills, and tool-integrated automation in a layout that can be installed all at once or selected skill-by-skill.

## What Orbit is

Orbit is a repository of reusable skills designed to extend AI agents with structured engineering workflows. It focuses on repository understanding, review, delivery workflows, security and quality flows, and integrations with external tools.

Rather than being a hosted service or a standalone DevOps platform, Orbit is a collection of installable skills and supporting references for agent-driven engineering work.

## Who this is for

Orbit is for teams and individuals extending AI agents with reusable skills for repository understanding, review, delivery workflows, and tool-integrated automation.

It is designed to work well with agent hosts such as Claude Code, Codex, OpenCode, OpenClaw, and similar environments that support installable or host-routed skills.

## Core capabilities

Orbit currently focuses on:

- workflow routing and orchestration
- repository understanding and change analysis
- code review and implementation guidance
- delivery planning and metrics workflows
- security and quality remediation flows
- packaged integrations for Jira, Bitbucket, Jenkins, Confluence, SonarQube, and Fortify

## Installation

### Install all skills

If you want the simplest setup, copy the entire `skills/` directory into your host skill installation location.

This is the recommended path if you want Orbit to be available as a full repository of reusable skills.

### Install selected skills

If you only need part of Orbit, copy only the specific skill directories you want from `skills/`.

Each skill directory includes its own `SKILL.md`. Some skills also include additional runtime notes, license files, or attribution notices where needed.

## Skill catalog

### Workflow orchestration
- `using-orbit`
- `change-implementation`
- `gate-remediation`

### Engineering context
- `repo-understanding`
- `code-review`

### Delivery workflows
- `sprint-kickoff`
- `delivery-metrics`
- `knowledge-capture`

### Security and quality
- `security-fix-guide`
- `pentest`
- `api-pentest`
- `network-pentest`
- `cloud-pentest`
- `sonarqube`
- `fortify`

### Tool integrations
- `jira`
- `bitbucket`
- `jenkins`
- `confluence`

## Repository structure

- `skills/` — installable skills and supporting references
- `docs/` — design and planning documents for repository evolution
- `LICENSES/` — third-party license texts and attribution materials used by imported or adapted skills

## Open-source status

Orbit has been prepared for public release with public examples and generalized documentation.

Orbit also includes a small number of adapted third-party skills with preserved attribution and license notices.

Some skills are still oriented toward enterprise-style engineering workflows, so you may need to adapt runtime configuration, credentials, and tool endpoints for your own environment.

## What Orbit is not

- Orbit is not a hosted service.
- Orbit is not a standalone DevOps platform.
- Orbit is a repository of reusable skills and supporting references for AI-agent workflows.

## Contributing

Issues and pull requests are welcome.

If you are extending Orbit, prefer keeping new skills self-contained and documenting runtime assumptions inside the skill directory.
