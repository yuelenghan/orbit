import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
export async function readNearestPackageVersion(fromFilePath) {
    let currentDir = dirname(fromFilePath);
    for (let index = 0; index < 8; index += 1) {
        try {
            const pkg = JSON.parse(await readFile(join(currentDir, 'package.json'), 'utf8'));
            if (typeof pkg.version === 'string' && pkg.version.trim()) {
                return pkg.version.trim();
            }
        }
        catch {
            // Continue walking upward.
        }
        const parentDir = dirname(currentDir);
        if (parentDir === currentDir) {
            break;
        }
        currentDir = parentDir;
    }
    return '0.0.0-dev';
}
