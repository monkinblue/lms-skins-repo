#!/usr/bin/env node
/**
 * Unified Master `repo.xml` Generator for the Retro & Sci-Fi LMS Skins Collection.
 *
 * Fetches each skin's `repo.xml` manifest (from sibling local directories or remote
 * raw GitHub URLs), extracts and validates each `<plugin>` entry, optionally downloads
 * and SHA-1 verifies each live `.zip` release asset (`--verify`), and emits the unified
 * `repo.xml` at the repository root for Lyrion Music Server (LMS) Additional Repositories.
 *
 * Usage:
 *   node scripts/generate-master-repo.mjs [--source=remote|local] [--verify]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outputPath = path.join(repoRoot, 'repo.xml');

const COLLECTION_TITLE = 'Retro & Sci-Fi LMS Skins Collection';

const SKIN_SOURCES = [
  {
    id: 'MuthurSkin',
    localRepoXml: path.resolve(repoRoot, '..', 'lms-muthur-skin', 'repo.xml'),
    remoteRepoXml: 'https://raw.githubusercontent.com/monkinblue/lms-muthur-skin/main/repo.xml',
  },
  {
    id: 'HiFiSkin',
    localRepoXml: path.resolve(repoRoot, '..', 'lms-hifi-skin', 'repo.xml'),
    remoteRepoXml: 'https://raw.githubusercontent.com/monkinblue/lms-hifi-skin/main/repo.xml',
  },
  {
    id: 'LcarsSkin',
    localRepoXml: path.resolve(repoRoot, '..', 'lms-lcars-skin', 'repo.xml'),
    remoteRepoXml: 'https://raw.githubusercontent.com/monkinblue/lms-lcars-skin/main/repo.xml',
  },
];

function parseArgs(argv) {
  let source = 'remote';
  let verify = false;
  for (const arg of argv) {
    if (arg === '--verify') verify = true;
    else if (arg === '--source=local') source = 'local';
    else if (arg === '--source=remote') source = 'remote';
    else if (arg === '-h' || arg === '--help') {
      console.log('Usage: node scripts/generate-master-repo.mjs [--source=remote|local] [--verify]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { source, verify };
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function extractPluginBlock(xml, expectedName) {
  const match = xml.match(/<plugin\b[^>]*>[\s\S]*?<\/plugin>/);
  if (!match) {
    throw new Error(`No <plugin> block found for ${expectedName}`);
  }
  const block = match[0];

  const nameMatch = block.match(/\bname="([^"]+)"/);
  const versionMatch = block.match(/\bversion="([^"]+)"/);
  const urlMatch = block.match(/<url>([^<]+)<\/url>/);
  const shaMatch = block.match(/<sha>([^<]+)<\/sha>/);

  if (!nameMatch || nameMatch[1] !== expectedName) {
    throw new Error(`Expected plugin name "${expectedName}", got "${nameMatch?.[1] ?? 'missing'}"`);
  }
  if (!versionMatch) {
    throw new Error(`Missing version attribute for ${expectedName}`);
  }
  if (!urlMatch) {
    throw new Error(`Missing <url> for ${expectedName}`);
  }
  if (!shaMatch || !/^[a-f0-9]{40}$/.test(shaMatch[1].trim())) {
    throw new Error(`Invalid 40-char lowercase SHA-1 for ${expectedName}: "${shaMatch?.[1] ?? ''}"`);
  }

  // Normalize indentation to 4 spaces inside <plugins>
  const normalizedLines = block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      if (line.startsWith('<plugin ') || line === '</plugin>') {
        return `    ${line}`;
      }
      return `      ${line}`;
    });

  return {
    name: nameMatch[1],
    version: versionMatch[1],
    url: urlMatch[1].trim(),
    sha: shaMatch[1].trim(),
    xml: normalizedLines.join('\n'),
  };
}

async function fetchText(url) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return await res.text();
}

async function verifyZipSha(url, expectedSha) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const actualSha = crypto.createHash('sha1').update(buf).digest('hex');
  if (actualSha !== expectedSha) {
    throw new Error(`SHA-1 mismatch for ${url}:\n  expected: ${expectedSha}\n  actual:   ${actualSha}`);
  }
  return { bytes: buf.length, actualSha };
}

async function main() {
  const { source, verify } = parseArgs(process.argv.slice(2));
  const entries = [];

  for (const skin of SKIN_SOURCES) {
    let xmlText;
    if (source === 'local') {
      xmlText = fs.readFileSync(skin.localRepoXml, 'utf8');
    } else {
      xmlText = await fetchText(skin.remoteRepoXml);
    }

    const parsed = extractPluginBlock(xmlText, skin.id);
    if (verify) {
      const check = await verifyZipSha(parsed.url, parsed.sha);
      console.log(
        `[VERIFIED] ${parsed.name} v${parsed.version} (${check.bytes.toLocaleString()} bytes) SHA-1 ${check.actualSha}`,
      );
    } else {
      console.log(`[COLLECTED] ${parsed.name} v${parsed.version} SHA-1 ${parsed.sha}`);
    }
    entries.push(parsed);
  }

  const masterXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<extensions>',
    '  <details>',
    `    <title lang="EN">${escapeXml(COLLECTION_TITLE)}</title>`,
    '  </details>',
    '  <plugins>',
    ...entries.map((e) => e.xml),
    '  </plugins>',
    '</extensions>',
    '',
  ].join('\n');

  fs.writeFileSync(outputPath, masterXml, 'utf8');
  console.log(`\nWrote unified master manifest (${entries.length} plugins) -> ${outputPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
