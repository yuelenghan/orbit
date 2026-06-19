# Output Conventions

## Code Review Severity Levels

Use these markers for every finding in code review:

| Marker | Meaning | Action |
|--------|---------|--------|
| 🚫 | Blocks merge | Security vulnerability, AC completely unimplemented |
| 🔴 | Must fix | Confirmed bug: NPE, resource leak, concurrency issue |
| 🟡 | Suggested improvement | Design consistency, maintainability, edge cases |
| 🟢 | Optional optimization | Naming, style, comments |

## Security Alert Classification

| Marker | Category | Action |
|--------|----------|--------|
| 🔴 | Confirmed high risk | Fix immediately, create tracker ticket when that provider is installed |
| 🟡 | Suspected false positive | Provide structured evidence; final decision is HUMAN |
| 🔵 | Low priority | Backlog as tech debt |

For suspected false positives, provide structured evidence:
1. Does the code have parameterized queries / input validation / security framework annotations?
2. Is this a pattern-matching false trigger by the scanner?
3. Is the code path reachable at runtime?

## Sprint Readiness Status

| Marker | Status | Meaning |
|--------|--------|---------|
| ✅ | Ready | AC complete, design doc present, estimate reasonable |
| ⚠️ | AC incomplete | Missing or unverifiable acceptance criteria (include draft suggestions) |
| ❌ | Missing design doc | No linked docs record found |
| 📊 | Risk alert | Estimate deviation > 50% vs historical data, or Sprint capacity overload |

## Data Quality Filters

Apply BEFORE computing averages:
- Cycle Time <= 0 days: mark as outlier, exclude
- Cycle Time > 60 days: mark as outlier, exclude
- Always report: "Valid samples: X / Total: Y"

## Hotspot Detection Thresholds

Candidate hotspot (meet ANY):
- Modified >= 8 times within the 50-commit analysis window
- Involves >= 3 different developers

Classification:
- Fix-type commit ratio > 40% → ⚠️ Architecture decay warning, recommend split evaluation
- Fix-type commit ratio <= 40% → Normal iteration hotspot, record only

Fix-type commit identification — match commit message keywords: `fix`, `bug`, `hotfix`, `patch`
