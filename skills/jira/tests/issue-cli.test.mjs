import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const jiraBin = resolve(testDir, '..', 'bin', 'jira');

function runJira(args, extraEnv = {}) {
  return spawnSync(jiraBin, args, {
    encoding: 'utf8',
    env: {
      ...process.env,
      ...extraEnv,
    },
  });
}

test('jira issue edit --help prints update usage', () => {
  const result = runJira(['issue', 'edit', '--help']);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /jira issue update/);
  assert.match(result.stdout, /--key <ISSUE_KEY>/);
  assert.equal(result.stderr, '');
});

test('jira issue edit routes to update validation', () => {
  const result = runJira(['issue', 'edit', '--key', 'TEST-1'], {
    JIRA_BASE_URL: 'https://jira.example.com',
    JIRA_TOKEN: 'secret-token',
  });

  assert.equal(result.status, 1);
  assert.doesNotMatch(result.stderr, /unsupported issue action: edit/);
  assert.match(result.stderr, /issue update requires at least one field change/);
});
