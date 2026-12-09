import { readdir, mkdir, copyFile, stat, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const output = path.join(here, '.generated/site');
const directories = new Set(['captures', 'documents', 'manifest-ui', 'preallocation-ui']);
const media = [];
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

async function stage(dir = '') {
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      if (!dir && !directories.has(entry.name)) continue;
      await mkdir(path.join(output, rel), { recursive: true });
      await stage(rel);
    } else if (entry.isFile()) {
      if (!dir && !/\.(html|css|js|pdf|png)$/.test(rel)) continue;
      const source = path.join(root, rel);
      if ((await stat(source)).size > 25 * 1024 * 1024) media.push(rel);
      else await copyFile(source, path.join(output, rel));
    }
  }
}
await stage();
await writeFile(path.join(here, '.generated/media.json'), JSON.stringify(media));
console.log('需上传到私有 R2 的文件', media);
