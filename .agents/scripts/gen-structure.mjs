#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_DIR = path.basename(path.resolve(__dirname, '..'));

const IGNORE_DIRS = new Set([
  '.git',
  '.agents',
  '.claude',
  'node_modules',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.output',
  '.svelte-kit',
  '.turbo',
  '.cache',
  'out',
  'coverage',
  'vendor',
  '__pycache__',
  '.venv',
  'venv',
  'playwright',
  'playwright-report',
  'test-results',
  'target',
]);

const IGNORE_FILES = new Set([
  '.DS_Store',
  'Thumbs.db',
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'bun.lockb',
  'composer.lock',
  'Cargo.lock',
  'poetry.lock',
]);

const MANIFEST_NAMES = new Set([
  'package.json',
  'composer.json',
  'pyproject.toml',
  'requirements.txt',
  'go.mod',
  'Cargo.toml',
  'pom.xml',
  'build.gradle',
  'Gemfile',
  'artisan',
  'manage.py',
  'tsconfig.json',
  'nest-cli.json',
]);

const CODE_EXTS = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx',
  '.py', '.php', '.go', '.rs', '.java', '.kt', '.rb', '.cs',
  '.vue', '.svelte', '.astro', '.blade.php',
]);

const MAX_DEPTH = 4;
const MAX_TREE_LINES = 250;

function parseRootArg(argv) {
  const idx = argv.indexOf('--root');
  if (idx !== -1 && argv[idx + 1]) {
    return path.resolve(argv[idx + 1]);
  }
  return process.cwd();
}

function isIgnoredFile(name) {
  return IGNORE_FILES.has(name) || name.endsWith('.log');
}

function detectStack(rootDir) {
  const stack = [];
  const scripts = [];

  const pkgPath = path.join(rootDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      const known = [
        'next', 'react', 'vue', 'nuxt', 'svelte', '@nestjs/core',
        'express', 'fastify', 'hono', 'vite', 'tailwindcss',
        'prisma', 'drizzle-orm', 'typescript', 'vitest', 'jest',
      ];
      for (const name of known) {
        if (deps[name]) stack.push(name);
      }
      if (stack.length === 0) stack.push('node');
      if (pkg.scripts) {
        for (const key of Object.keys(pkg.scripts)) {
          scripts.push(`${key}: ${pkg.scripts[key]}`);
        }
      }
    } catch {
      stack.push('node (unparsed package.json)');
    }
  }

  const composerPath = path.join(rootDir, 'composer.json');
  if (fs.existsSync(composerPath)) {
    try {
      const comp = JSON.parse(fs.readFileSync(composerPath, 'utf8'));
      const req = { ...comp.require, ...comp['require-dev'] };
      if (req['laravel/framework']) stack.push('laravel');
      else stack.push('php/composer');
    } catch {
      stack.push('php/composer');
    }
  }

  if (fs.existsSync(path.join(rootDir, 'pyproject.toml')) || fs.existsSync(path.join(rootDir, 'requirements.txt'))) {
    stack.push('python');
  }
  if (fs.existsSync(path.join(rootDir, 'go.mod'))) stack.push('go');
  if (fs.existsSync(path.join(rootDir, 'Cargo.toml'))) stack.push('rust');

  return { stack, scripts };
}

function scanProject(rootDir) {
  const treeLines = [];
  const manifests = [];
  let totalFiles = 0;
  let codeFiles = 0;
  let truncated = 0;

  function walk(dir, prefix, depth) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    const filtered = entries
      .filter((e) => (e.isDirectory() ? !IGNORE_DIRS.has(e.name) : !isIgnoredFile(e.name)))
      .sort((a, b) => {
        if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
        return a.name.localeCompare(b.name);
      });

    filtered.forEach((entry, index) => {
      const isLast = index === filtered.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(rootDir, fullPath).replaceAll('\\', '/');

      if (entry.isDirectory()) {
        if (treeLines.length < MAX_TREE_LINES) {
          treeLines.push(`${prefix}${connector}${entry.name}/`);
        } else {
          truncated += 1;
        }
        if (depth < MAX_DEPTH) {
          walk(fullPath, prefix + (isLast ? '    ' : '│   '), depth + 1);
        } else if (fs.readdirSync(fullPath).length > 0 && treeLines.length < MAX_TREE_LINES) {
          treeLines.push(`${prefix}${isLast ? '    ' : '│   '}└── ...`);
        }
        return;
      }

      totalFiles += 1;
      const ext = path.extname(entry.name);
      if (CODE_EXTS.has(ext) || entry.name.endsWith('.blade.php')) {
        codeFiles += 1;
      }
      if (MANIFEST_NAMES.has(entry.name) || /^((next|vite|nuxt|tailwind|jest|vitest)\.config\.|dockerfile|docker-compose)/i.test(entry.name)) {
        manifests.push(relPath);
      }

      if (treeLines.length < MAX_TREE_LINES) {
        treeLines.push(`${prefix}${connector}${entry.name}`);
      } else {
        truncated += 1;
      }
    });
  }

  walk(rootDir, '', 1);
  return { treeLines, manifests, totalFiles, codeFiles, truncated };
}

function classifyState(scan, stackInfo) {
  const hasAnyManifest = scan.manifests.length > 0 || stackInfo.stack.length > 0;
  if (scan.codeFiles === 0 && !hasAnyManifest) {
    return 'EMPTY (no source files or framework manifest yet)';
  }
  if (hasAnyManifest && scan.codeFiles <= 15) {
    return 'BOILERPLATE (starter framework or minimal codebase — verify against PRD)';
  }
  return 'EXISTING';
}

function buildMarkdown(rootDir) {
  const scan = scanProject(rootDir);
  const stackInfo = detectStack(rootDir);
  const state = classifyState(scan, stackInfo);
  const generatedAt = new Date().toISOString();

  const lines = [
    '# Project Structure',
    '',
    `> Generated by \`${KIT_DIR}/scripts/gen-structure.mjs\` at ${generatedAt}`,
    '',
    `- **Project State:** ${state}`,
    `- **Detected Stack:** ${stackInfo.stack.length > 0 ? stackInfo.stack.join(', ') : '(none detected)'}`,
    `- **Source / Total Non-Ignored Files:** ${scan.codeFiles} code / ${scan.totalFiles} total`,
    '',
    '## Key Manifests & Configs',
    '',
  ];

  if (scan.manifests.length > 0) {
    for (const m of scan.manifests) lines.push(`- \`${m}\``);
  } else {
    lines.push('- _(none)_');
  }

  if (stackInfo.scripts.length > 0) {
    lines.push('', '## Package Scripts', '');
    for (const s of stackInfo.scripts.slice(0, 12)) {
      lines.push(`- \`${s}\``);
    }
  }

  lines.push('', '## Directory Tree', '', '```text');
  if (scan.treeLines.length === 0) {
    lines.push('(empty project directory)');
  } else {
    lines.push(...scan.treeLines);
    if (scan.truncated > 0) {
      lines.push(`... (${scan.truncated} more entries truncated)`);
    }
  }
  lines.push('```', '');

  return lines.join('\n');
}

const rootDir = parseRootArg(process.argv.slice(2));
const docsDir = path.join(rootDir, KIT_DIR, 'docs');
const outFile = path.join(docsDir, 'STRUCTURE.md');

fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(outFile, buildMarkdown(rootDir), 'utf8');
console.log(`✔ Generated ${path.relative(rootDir, outFile).replaceAll('\\', '/')}`);
