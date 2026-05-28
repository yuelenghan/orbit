import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
export async function readNearestPackageVersion(startPath) {
    let currentDir = dirname(startPath);
    while (true) {
        const packageJsonPath = join(currentDir, 'package.json');
        try {
            const content = await readFile(packageJsonPath, 'utf8');
            const parsed = JSON.parse(content);
            return parsed.version ?? 'unknown';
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
