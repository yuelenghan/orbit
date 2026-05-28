import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export async function readNearestPackageVersion(startPath) {
    let currentDir = dirname(startPath);
    while (true) {
        const packageJsonPath = join(currentDir, 'package.json');
        try {
            const raw = await readFile(packageJsonPath, 'utf8');
            const pkg = JSON.parse(raw);
            return pkg.version ?? 'unknown';
        }
        catch (error) {
            if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')) {
                throw error;
            }
        }
        const parentDir = dirname(currentDir);
        if (parentDir === currentDir) {
            return 'unknown';
        }
        currentDir = parentDir;
    }
}
export async function getPackageVersion() {
    return readNearestPackageVersion(fileURLToPath(import.meta.url));
}
