import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface PostManifest {
  url: string;
}

const X_STATUS_URL_PATTERN = /^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/;

function resolveDirectories(): { botDir: string; outputDir: string } {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  return { botDir, outputDir };
}

function loadValidatedPostManifest(sourcePath: string): string {
  const raw = readFileSync(sourcePath, 'utf8');
  const byteSize = Buffer.byteLength(raw, 'utf8');
  if (byteSize === 0 || byteSize > 16384) {
    throw new Error(`POST.json byte length (${byteSize}) must be between 1 and 16384 bytes`);
  }
  const parsed = JSON.parse(raw) as Partial<PostManifest>;
  const candidateUrl = typeof parsed?.url === 'string' ? parsed.url.trim() : '';
  if (!X_STATUS_URL_PATTERN.test(candidateUrl)) {
    throw new Error(`Invalid X post URL in POST.json: ${String(parsed?.url)}`);
  }
  return JSON.stringify({ url: candidateUrl }, null, 2) + '\n';
}

function main(): void {
  const { botDir, outputDir } = resolveDirectories();
  const sourceFile = join(botDir, 'POST.json');
  const destinationFile = join(outputDir, 'POST.json');

  mkdirSync(outputDir, { recursive: true });
  const normalizedPayload = loadValidatedPostManifest(sourceFile);
  writeFileSync(destinationFile, normalizedPayload, 'utf8');
}

main();
