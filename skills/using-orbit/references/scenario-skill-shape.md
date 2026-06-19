# Scenario Skill Shape

Use this reference when editing Orbit scenario or workflow skills.

## Required structure

A typical scenario skill should appear in this order:

1. frontmatter
2. title and one-sentence purpose
3. trigger-only or routing guard when the skill supports trigger validation
4. capability dependencies
5. inputs
6. missing-input collection rules
7. before-you-start references
8. preflight/config rules
9. workflow steps, phases, or route logic
10. output
11. write-confirmation or dedup details only when the skill performs writes

## Missing-input collection rules

Use a short, normalized block instead of repeating long free-form instructions.

Recommended wording:

    ## Missing-input collection rules

    Ask for all missing required inputs in one plain-text message.
    Prefer the smallest missing set that unblocks the selected route.
    Use normalized shared field names from `../using-orbit/references/common-input-contract.md` whenever the input belongs to the shared capability contract.
    Avoid provider-specific aliases when the shared field name already expresses the same fact.

Adjust the relative path only when the file location changes.

## Shared-rule references

Do not restate these rules in full when a short pointer is enough:
- write confirmation and stop conditions → `safety-rules.md`
- provider selection and capability mapping → `provider-resolution.md`
- shared input names → `common-input-contract.md`
- output markers and severity language → `output-conventions.md`
- CLI caveats → `cli-patterns.md`

## Keep in the skill

A scenario skill should still keep:
- why the skill exists
- what inputs are required
- the route-specific workflow or phase logic
- output and completion expectations
- any true skill-specific exception

## Do not do this

- do not rewrite the full shared write-confirmation protocol into every skill
- do not replace shared fields such as `REPO_PROVIDER` or `TRACKER_PROJECT` with provider-specific names when the shared field already exists
- do not hide route-specific workflow behind a link without summarizing the actual behavior in the skill
