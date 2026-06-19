# Packaged Provider Skill Shape

Use this reference when editing packaged provider skills backed by local launchers and packaged runtimes.

## Required structure

A typical packaged provider skill should appear in this order:

1. frontmatter
2. title and one-sentence purpose
3. runtime and execution
4. scope and boundaries
5. capability domain
6. config check
7. quick reference when it improves usability
8. supporting files
9. provider-specific caveats

## File split

Use the packaged files for different purposes:
- `SKILL.md` — agent behavior, execution boundary, capability identity, file pointers
- `README.txt` — installation, platform behavior, runtime bootstrap, local doctor/version checks
- `references/commands.md` — command families and packaged command forms
- `references/usage.md` — read/write behavior, config recovery, provider-specific execution policy

## Config check section

Recommended wording:

    ## Config check

    Run `<provider> config get` when configuration state is unknown or before the first provider-scoped task in a new session.

Replace `<provider>` with the real launcher command.

## Keep in the skill

A packaged provider skill should still keep:
- the launcher entry form
- boundary rules such as "do not call REST directly"
- capability domain and provided operations
- pointers to `README.txt`, `references/commands.md`, and `references/usage.md`
- any real provider caveat such as Fortify executable-bit workarounds or Bitbucket review behavior

## Do not do this

- do not turn `SKILL.md` into a long installation manual
- do not duplicate the full command catalog when `references/commands.md` is already the source of truth
- do not delete provider-specific caveats in the name of template purity
