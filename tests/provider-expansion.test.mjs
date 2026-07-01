import { execFile as execFileCallback } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execFile = promisify(execFileCallback);

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

async function loadModule(relativePath) {
  return import(pathToFileURL(join(REPO_ROOT, relativePath)).href);
}

async function captureStreams(fn) {
  const stdoutChunks = [];
  const stderrChunks = [];
  const stdoutWrite = process.stdout.write;
  const stderrWrite = process.stderr.write;
  const originalExitCode = process.exitCode;
  process.exitCode = undefined;

  process.stdout.write = (chunk, encoding, callback) => {
    stdoutChunks.push(Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk));
    if (typeof encoding === 'function') {
      encoding();
      return true;
    }
    if (typeof callback === 'function') {
      callback();
    }
    return true;
  };

  process.stderr.write = (chunk, encoding, callback) => {
    stderrChunks.push(Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk));
    if (typeof encoding === 'function') {
      encoding();
      return true;
    }
    if (typeof callback === 'function') {
      callback();
    }
    return true;
  };

  try {
    await fn();
    return {
      stdout: stdoutChunks.join(''),
      stderr: stderrChunks.join(''),
      exitCode: process.exitCode ?? 0,
    };
  } finally {
    process.stdout.write = stdoutWrite;
    process.stderr.write = stderrWrite;
    process.exitCode = originalExitCode;
  }
}

test('installation matrix lists the new providers', async () => {
  const content = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/installation-matrix.md'), 'utf8');

  assert.match(content, /\| `repo` \| `bitbucket`, `github`, `gitlab` \|/);
  assert.match(content, /\| `tracker` \| `jira`, `github-issue` \|/);
  assert.match(content, /\| `docs` \| `confluence`, `obsidian` \|/);
  assert.match(content, /\| `ci` \| `jenkins`, `github-workflow` \|/);
});

test('README lists the new packaged integrations', async () => {
  const content = await readFile(join(REPO_ROOT, 'README.md'), 'utf8');

  assert.match(content, /`gitlab`/);
  assert.match(content, /`github-issue`/);
  assert.match(content, /`github-workflow`/);
  assert.match(content, /`obsidian`/);
});

test('README documents Windows manual install commands', async () => {
  const content = await readFile(join(REPO_ROOT, 'README.md'), 'utf8');

  assert.match(content, /# PowerShell/);
  assert.match(content, /New-Item -ItemType Directory -Force/);
  assert.match(content, /Copy-Item -Recurse -Force/);
  assert.match(content, /\$env:USERPROFILE\\\.openclaw\\workspace\\skills/);
  assert.match(content, /\$env:USERPROFILE\\\.claude\\skills/);
  assert.match(content, /\$env:USERPROFILE\\\.codex\\skills/);
});

test('packaged runtime metadata covers macOS and Windows targets', async () => {
  const providers = [
    { name: 'bitbucket', prefix: 'BITBUCKET', metadata: 'app/dist/runtime/metadata.js' },
    { name: 'confluence', prefix: 'CONFLUENCE', metadata: 'app/dist/runtime/metadata.js' },
    { name: 'fortify', prefix: 'FORTIFY' },
    { name: 'github', prefix: 'GITHUB', metadata: 'app/dist/runtime/metadata.js' },
    { name: 'jenkins', prefix: 'JENKINS', metadata: 'app/dist/runtime/metadata.js' },
    { name: 'jira', prefix: 'JIRA', metadata: 'app/dist/runtime/metadata.js' },
    { name: 'sonarqube', prefix: 'SONARQUBE', metadata: 'app/dist/src/runtime/metadata.js' },
  ];

  for (const provider of providers) {
    const envContent = await readFile(join(REPO_ROOT, `skills/${provider.name}/assets/runtime-bootstrap.env`), 'utf8');
    assert.match(
      envContent,
      new RegExp(`${provider.prefix}_RUNTIME_SUPPORTED_TARGETS=.*darwin-arm64.*darwin-x64.*win32-x64`),
      `${provider.name} runtime targets should include both macOS architectures and Windows x64`,
    );
    assert.match(envContent, new RegExp(`${provider.prefix}_RUNTIME_SHA256_DARWIN_X64=`));
    assert.match(envContent, new RegExp(`${provider.prefix}_RUNTIME_SHA256_WIN32_X64=`));

    if (provider.metadata) {
      const metadataContent = await readFile(join(REPO_ROOT, `skills/${provider.name}/${provider.metadata}`), 'utf8');
      assert.match(metadataContent, /id: 'darwin-x64'/);
      assert.match(metadataContent, /platform: 'darwin'/);
      assert.match(metadataContent, /arch: 'x64'/);
      assert.match(metadataContent, /sha256: 'deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02'/);
    }
  }
});

test('download-on-demand POSIX launchers accept Intel macOS', async () => {
  const launchers = ['bitbucket', 'confluence', 'github', 'jenkins', 'jira', 'sonarqube'];

  for (const name of launchers) {
    const launcherContent = await readFile(join(REPO_ROOT, `skills/${name}/bin/${name}`), 'utf8');
    assert.match(launcherContent, /x86_64\|amd64\)/, `${name} launcher should match Intel macOS`);
    assert.match(launcherContent, new RegExp(`${name.toUpperCase().replace(/-/g, '_')}_RUNTIME_SHA256_DARWIN_X64`));
  }
});

test('Fortify launcher supports Windows and both macOS architectures', async () => {
  const envContent = await readFile(join(REPO_ROOT, 'skills/fortify/assets/runtime-bootstrap.env'), 'utf8');
  const posixLauncher = await readFile(join(REPO_ROOT, 'skills/fortify/bin/fortify'), 'utf8');
  const windowsLauncher = await readFile(join(REPO_ROOT, 'skills/fortify/bin/fortify.cmd'), 'utf8');
  const cliContent = await readFile(join(REPO_ROOT, 'skills/fortify/app/dist/cli.js'), 'utf8');

  assert.match(envContent, /FORTIFY_RUNTIME_SUPPORTED_TARGETS=darwin-arm64,darwin-x64,win32-x64/);
  assert.match(envContent, /FORTIFY_RUNTIME_SHA256_DARWIN_X64=deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02/);
  assert.match(envContent, /FORTIFY_RUNTIME_SHA256_WIN32_X64=55b639295920b219bb2acbcfa00f90393a2789095b7323f79475c9f34795f217/);
  assert.match(envContent, /FORTIFY_JAVA_RUNTIME_URL_DARWIN_X64=/);
  assert.match(envContent, /FORTIFY_JAVA_RUNTIME_SHA256_DARWIN_X64=b341fb8ed5b70d49066b98176bc98e30f55082192403deb60e0cd5948b6e7923/);
  assert.match(envContent, /FORTIFY_JAVA_RUNTIME_URL_WIN32_X64=/);
  assert.match(envContent, /FORTIFY_JAVA_RUNTIME_SHA256_WIN32_X64=be26677aaa20b39a62edcaab4c8857a8b76673b0f45abc0b6143b142b62717e4/);

  assert.doesNotMatch(windowsLauncher, /currently supports only/);
  assert.match(windowsLauncher, /FORTIFY_SKILL_JAVA_RUNTIME/);
  assert.match(windowsLauncher, /Expand-Archive/);
  assert.match(posixLauncher, /Darwin:x86_64\|Darwin:amd64/);
  assert.match(posixLauncher, /FORTIFY_JAVA_RUNTIME_URL_DARWIN_X64/);
  assert.match(cliContent, /target: 'darwin-x64'/);
  assert.doesNotMatch(cliContent, /Use the packaged skill on darwin-arm64/);
});

test('gitlab CLI prints help with repo groups', async () => {
  const { runCli } = await loadModule('skills/gitlab/app/dist/cli.js');
  const result = await captureStreams(() => runCli([]));

  assert.equal(result.exitCode, 0);
  assert.match(result.stdout, /gitlab-cli/);
  assert.match(result.stdout, /repo\s+Repository commands/);
  assert.match(result.stdout, /branch\s+Branch commands/);
  assert.match(result.stdout, /pr\s+Merge request commands/);
  assert.match(result.stdout, /commit\s+Commit commands/);
});

test('github-issue CLI stores config and exposes issue and sprint groups', async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'github-issue-'));
  const configPath = join(tempDir, 'config.json');
  const { runCli } = await loadModule('skills/github-issue/app/dist/cli.js');

  const helpResult = await captureStreams(() => runCli([]));
  assert.equal(helpResult.exitCode, 0);
  assert.match(helpResult.stdout, /github-issue-cli/);
  assert.match(helpResult.stdout, /issue\s+Issue commands/);
  assert.match(helpResult.stdout, /sprint\s+Sprint commands/);

  const setResult = await captureStreams(() =>
    runCli(['config', 'set', '--base-url', 'https://example.test/api/v3', '--token', 'secret-token'], { configPath }),
  );
  assert.equal(setResult.exitCode, 0);
  assert.equal(JSON.parse(setResult.stdout).ok, true);

  const getResult = await captureStreams(() => runCli(['config', 'get'], { configPath }));
  const payload = JSON.parse(getResult.stdout);
  assert.equal(payload.ok, true);
  assert.equal(payload.data.baseUrl, 'https://example.test/api/v3');
  assert.equal(payload.data.hasToken, true);
});

test('github-workflow CLI stores config and exposes CI groups', async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'github-workflow-'));
  const configPath = join(tempDir, 'config.json');
  const { runCli } = await loadModule('skills/github-workflow/app/dist/cli.js');

  const helpResult = await captureStreams(() => runCli([]));
  assert.equal(helpResult.exitCode, 0);
  assert.match(helpResult.stdout, /github-workflow-cli/);
  assert.match(helpResult.stdout, /job\s+Workflow job commands/);
  assert.match(helpResult.stdout, /build\s+Workflow run commands/);
  assert.match(helpResult.stdout, /queue\s+Queued run commands/);

  const setResult = await captureStreams(() =>
    runCli(['config', 'set', '--base-url', 'https://example.test/api/v3', '--token', 'secret-token'], { configPath }),
  );
  assert.equal(setResult.exitCode, 0);
  assert.equal(JSON.parse(setResult.stdout).ok, true);
});

test('common input contract can express the new provider mappings', async () => {
  const content = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/common-input-contract.md'), 'utf8');

  assert.match(content, /selected repo provider such as `bitbucket`, `github`, or `gitlab`/);
  assert.match(content, /GitHub Issue: owner\/repo/);
  assert.match(content, /Obsidian: top-level folder name/);
});

test('scenario docs mention the new provider routes or limitations', async () => {
  const usingOrbit = await readFile(join(REPO_ROOT, 'skills/using-orbit/SKILL.md'), 'utf8');
  const sprintKickoff = await readFile(join(REPO_ROOT, 'skills/sprint-kickoff/SKILL.md'), 'utf8');
  const deliveryMetrics = await readFile(join(REPO_ROOT, 'skills/delivery-metrics/SKILL.md'), 'utf8');
  const knowledgeCapture = await readFile(join(REPO_ROOT, 'skills/knowledge-capture/SKILL.md'), 'utf8');
  const changeImplementation = await readFile(join(REPO_ROOT, 'skills/change-implementation/SKILL.md'), 'utf8');
  const changeCommands = await readFile(join(REPO_ROOT, 'skills/change-implementation/references/commands.md'), 'utf8');
  const changeUsage = await readFile(join(REPO_ROOT, 'skills/change-implementation/references/usage.md'), 'utf8');
  const codeReview = await readFile(join(REPO_ROOT, 'skills/code-review/SKILL.md'), 'utf8');
  const securityFixGuide = await readFile(join(REPO_ROOT, 'skills/security-fix-guide/SKILL.md'), 'utf8');
  const gateRemediation = await readFile(join(REPO_ROOT, 'skills/gate-remediation/SKILL.md'), 'utf8');
  const gateCommands = await readFile(join(REPO_ROOT, 'skills/gate-remediation/references/commands.md'), 'utf8');
  const gateUsage = await readFile(join(REPO_ROOT, 'skills/gate-remediation/references/usage.md'), 'utf8');
  const installationMatrix = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/installation-matrix.md'), 'utf8');
  const capabilityModel = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/capability-contracts.md'), 'utf8');

  assert.match(usingOrbit, /github-workflow/);
  assert.match(sprintKickoff, /github-issue sprint get/);
  assert.match(sprintKickoff, /obsidian content search/);
  assert.match(deliveryMetrics, /gitlab repo list/);
  assert.match(deliveryMetrics, /obsidian content create/);
  assert.match(deliveryMetrics, /gitlab:group-or-user\/sample-repo/);
  assert.match(knowledgeCapture, /gitlab commit list/);
  assert.match(knowledgeCapture, /obsidian content create/);
  assert.match(changeImplementation, /github-issue issue search/);
  assert.match(changeImplementation, /gitlab pr create/);
  assert.match(changeImplementation, /github-workflow build get/);
  assert.match(changeImplementation, /obsidian content search/);
  assert.match(changeCommands, /github-issue issue get/);
  assert.match(changeCommands, /gitlab pr list/);
  assert.match(changeCommands, /github-workflow job get/);
  assert.match(changeUsage, /GitHub Issue/);
  assert.match(changeUsage, /GitLab/);
  assert.match(changeUsage, /GitHub Workflow/);
  assert.match(changeUsage, /Obsidian/);
  assert.match(codeReview, /gitlab pr get/);
  assert.match(codeReview, /github-issue issue get/);
  assert.match(codeReview, /obsidian content search/);
  assert.match(codeReview, /github-workflow build get/);
  assert.match(securityFixGuide, /gitlab repo content/);
  assert.match(securityFixGuide, /github-issue issue create/);
  assert.match(gateRemediation, /github-workflow/);
  assert.match(gateCommands, /gitlab pr create/);
  assert.match(gateCommands, /github-workflow build get/);
  assert.match(gateCommands, /Do not call provider CLI or selected provider CLIs before provider choice is complete/);
  assert.match(gateUsage, /github-workflow/);
  assert.match(gateUsage, /call provider CLI or selected provider CLIs/);
  assert.match(gateUsage, /carrying repo-provider reviewer enhancements when available/);
  assert.match(installationMatrix, /`bitbucket`, `github`, and `gitlab` install as sibling provider skills/);
  assert.match(capabilityModel, /Bitbucket, GitHub, GitLab, Jira, GitHub Issue, Confluence, or Obsidian/);
});

test('shared references mention the new providers', async () => {
  const cliPatterns = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/cli-patterns.md'), 'utf8');
  const safetyRules = await readFile(join(REPO_ROOT, 'skills/using-orbit/references/safety-rules.md'), 'utf8');

  assert.match(cliPatterns, /## GitLab Skill/);
  assert.match(cliPatterns, /## GitHub Issue Skill/);
  assert.match(cliPatterns, /## GitHub Workflow Skill/);
  assert.match(cliPatterns, /## Obsidian Skill/);

  assert.match(safetyRules, /gitlab config set --base-url <GITLAB_BASE_URL> --token <PAT>/);
  assert.match(safetyRules, /github-issue config set --base-url <GITHUB_BASE_URL> --token <PAT>/);
  assert.match(safetyRules, /github-workflow config set --base-url <GITHUB_BASE_URL> --token <PAT>/);
  assert.match(safetyRules, /obsidian config set --vault-path <VAULT_PATH>/);
});

test('CLAUDE guidance includes new provider launchers and references', async () => {
  const content = await readFile(join(REPO_ROOT, 'CLAUDE.md'), 'utf8');

  assert.match(content, /\.\/skills\/gitlab\/bin\/gitlab version/);
  assert.match(content, /\.\/skills\/github-issue\/bin\/github-issue version/);
  assert.match(content, /\.\/skills\/github-workflow\/bin\/github-workflow version/);
  assert.match(content, /\.\/skills\/obsidian\/bin\/obsidian version/);
  assert.match(content, /skills\/gitlab\/references\/commands\.md/);
  assert.match(content, /skills\/github-issue\/references\/commands\.md/);
  assert.match(content, /skills\/github-workflow\/references\/commands\.md/);
  assert.match(content, /skills\/obsidian\/references\/commands\.md/);
});

test('new provider packages include manifests and working launchers', async () => {
  const providers = [
    { name: 'gitlab', launcher: 'bin/gitlab' },
    { name: 'github-issue', launcher: 'bin/github-issue' },
    { name: 'github-workflow', launcher: 'bin/github-workflow' },
    { name: 'obsidian', launcher: 'bin/obsidian' },
  ];

  for (const provider of providers) {
    const manifestContent = await readFile(join(REPO_ROOT, `skills/${provider.name}/manifest.json`), 'utf8');
    const manifest = JSON.parse(manifestContent);
    assert.equal(manifest.version, '0.1.0');
    assert.ok(manifest.files['SKILL.md']);
    assert.ok(manifest.files['app/dist/cli.js']);
    assert.ok(manifest.files[provider.launcher]);

    const { stdout } = await execFile(join(REPO_ROOT, `skills/${provider.name}/${provider.launcher}`), ['version']);
    const payload = JSON.parse(stdout);
    assert.equal(payload.ok, true);
    assert.equal(payload.data.version, '0.1.0');
  }
});

test('obsidian CLI can create, read, search, update, and label notes in a local vault', async () => {
  const vaultPath = await mkdtemp(join(tmpdir(), 'obsidian-vault-'));
  const tempDir = await mkdtemp(join(tmpdir(), 'obsidian-config-'));
  const configPath = join(tempDir, 'config.json');
  const { runCli } = await loadModule('skills/obsidian/app/dist/cli.js');

  const setResult = await captureStreams(() =>
    runCli(['config', 'set', '--vault-path', vaultPath], { configPath }),
  );
  assert.equal(setResult.exitCode, 0);
  assert.equal(JSON.parse(setResult.stdout).ok, true);

  const createResult = await captureStreams(() =>
    runCli(
      ['content', 'create', '--space', 'engineering', '--title', 'Design Note', '--body', 'Initial body', '--parent-ref', 'providers'],
      { configPath },
    ),
  );
  const created = JSON.parse(createResult.stdout);
  assert.equal(created.ok, true);
  assert.match(created.data.path, /engineering\/providers\/Design Note\.md$/);

  const getResult = await captureStreams(() =>
    runCli(['content', 'get', '--path', 'engineering/providers/Design Note.md'], { configPath }),
  );
  const note = JSON.parse(getResult.stdout);
  assert.equal(note.ok, true);
  assert.match(note.data.body, /Initial body/);

  const labelResult = await captureStreams(() =>
    runCli(['content', 'label-add', '--path', 'engineering/providers/Design Note.md', '--label', 'pitfall'], { configPath }),
  );
  assert.equal(JSON.parse(labelResult.stdout).ok, true);

  const updateResult = await captureStreams(() =>
    runCli(['content', 'update', '--path', 'engineering/providers/Design Note.md', '--body', 'Updated body'], { configPath }),
  );
  assert.equal(JSON.parse(updateResult.stdout).ok, true);

  const searchResult = await captureStreams(() =>
    runCli(['content', 'search', '--query', 'Updated body'], { configPath }),
  );
  const search = JSON.parse(searchResult.stdout);
  assert.equal(search.ok, true);
  assert.equal(search.data.length, 1);
  assert.match(search.data[0].path, /engineering\/providers\/Design Note\.md$/);

  const noteContent = await readFile(join(vaultPath, 'engineering/providers/Design Note.md'), 'utf8');
  assert.match(noteContent, /tags:\n  - pitfall/);
  assert.match(noteContent, /Updated body/);
});
