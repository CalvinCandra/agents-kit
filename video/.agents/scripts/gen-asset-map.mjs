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
  '.turbo',
  '.cache',
  '__pycache__',
  '.venv',
  'venv',
  'partial_movie_files',
]);

const IGNORE_FILES = new Set([
  '.DS_Store',
  'Thumbs.db',
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'bun.lockb',
]);

const MANIFEST_NAMES = new Set([
  'package.json',
  'tsconfig.json',
  'pyproject.toml',
  'requirements.txt',
  'remotion.config.ts',
  'remotion.config.mjs',
  'manim.cfg',
]);

const CODE_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.sh',
]);

const MEDIA_CATEGORIES = {
  audio: new Set(['.mp3', '.wav', '.aac', '.m4a', '.ogg', '.flac']),
  video: new Set(['.mp4', '.mov', '.webm', '.mkv']),
  images: new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']),
  models3d: new Set(['.glb', '.gltf', '.obj', '.fbx']),
  fonts: new Set(['.ttf', '.otf', '.woff', '.woff2']),
};

const MAX_DEPTH = 4;
const MAX_TREE_LINES = 220;
const MAX_ASSETS_PER_GROUP = 25;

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

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function classifyMedia(ext) {
  for (const [category, exts] of Object.entries(MEDIA_CATEGORIES)) {
    if (exts.has(ext)) return category;
  }
  return null;
}

function detectVideoStack(rootDir) {
  const stack = [];
  const scripts = [];

  const pkgPath = path.join(rootDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      const known = [
        'remotion', '@remotion/cli', '@remotion/three', '@remotion/captions',
        '@remotion/media-utils', 'three', '@react-three/fiber', '@react-three/drei',
        'fluent-ffmpeg', '@ffmpeg/ffmpeg', 'tailwindcss', 'typescript',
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

  for (const pyFile of ['pyproject.toml', 'requirements.txt']) {
    const pyPath = path.join(rootDir, pyFile);
    if (fs.existsSync(pyPath)) {
      const content = fs.readFileSync(pyPath, 'utf8').toLowerCase();
      if (content.includes('manim') && !stack.includes('manim')) stack.push('manim');
      if (content.includes('moviepy') && !stack.includes('moviepy')) stack.push('moviepy');
      if (content.includes('edge-tts') && !stack.includes('edge-tts')) stack.push('edge-tts');
      if (content.includes('whisper') && !stack.includes('whisper')) stack.push('whisper');
      if (!stack.some((s) => ['manim', 'moviepy', 'python'].includes(s))) stack.push('python');
    }
  }

  return { stack, scripts };
}

function scanProject(rootDir) {
  const treeLines = [];
  const manifests = [];
  const assets = { audio: [], video: [], images: [], models3d: [], fonts: [] };
  let totalFiles = 0;
  let codeFiles = 0;
  let mediaFiles = 0;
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
      const ext = path.extname(entry.name).toLowerCase();
      if (CODE_EXTS.has(ext)) codeFiles += 1;
      if (MANIFEST_NAMES.has(entry.name) || /^remotion\.config\./i.test(entry.name)) {
        manifests.push(relPath);
      }

      const category = classifyMedia(ext);
      if (category) {
        mediaFiles += 1;
        let size = '';
        try {
          size = formatBytes(fs.statSync(fullPath).size);
        } catch {
          size = '?';
        }
        assets[category].push({ path: relPath, size });
      }

      if (treeLines.length < MAX_TREE_LINES) {
        treeLines.push(`${prefix}${connector}${entry.name}`);
      } else {
        truncated += 1;
      }
    });
  }

  walk(rootDir, '', 1);
  return { treeLines, manifests, assets, totalFiles, codeFiles, mediaFiles, truncated };
}

function classifyState(scan, stackInfo) {
  const hasAnyManifest = scan.manifests.length > 0 || stackInfo.stack.length > 0;
  if (scan.codeFiles === 0 && scan.mediaFiles === 0 && !hasAnyManifest) {
    return 'EMPTY (no video engine, scenes, or assets yet)';
  }
  if (hasAnyManifest && scan.codeFiles <= 15) {
    return 'TEMPLATE (starter video setup — verify against BRIEF.md)';
  }
  return 'EXISTING';
}

function detectLocalSkills(rootDir) {
  const skillsDir = path.join(rootDir, KIT_DIR, 'skills');
  if (!fs.existsSync(skillsDir)) return [];
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function buildMarkdown(rootDir) {
  const scan = scanProject(rootDir);
  const stackInfo = detectVideoStack(rootDir);
  const localSkills = detectLocalSkills(rootDir);
  const state = classifyState(scan, stackInfo);
  const generatedAt = new Date().toISOString();

  const lines = [
    '# Video Project Structure & Assets',
    '',
    `> Generated by \`${KIT_DIR}/scripts/gen-asset-map.mjs\` at ${generatedAt}`,
    '',
    `- **Project State:** ${state}`,
    `- **Detected Engines:** ${stackInfo.stack.length > 0 ? stackInfo.stack.join(', ') : '(none detected)'}`,
    `- **Installed Local Skills (${KIT_DIR}/skills/):** ${localSkills.length > 0 ? localSkills.join(', ') : '(none)'}`,
    `- **Files Summary:** ${scan.codeFiles} code / ${scan.mediaFiles} media / ${scan.totalFiles} total`,
    '',
    '## Key Configs',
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

  lines.push('', '## Media Assets Inventory', '');
  let anyAssets = false;
  for (const [category, items] of Object.entries(scan.assets)) {
    if (items.length === 0) continue;
    anyAssets = true;
    lines.push(`### ${category} (${items.length})`);
    for (const item of items.slice(0, MAX_ASSETS_PER_GROUP)) {
      lines.push(`- \`${item.path}\` (${item.size})`);
    }
    if (items.length > MAX_ASSETS_PER_GROUP) {
      lines.push(`- ... (${items.length - MAX_ASSETS_PER_GROUP} more)`);
    }
    lines.push('');
  }
  if (!anyAssets) {
    lines.push('_(no audio, video, image, 3D, or font assets found yet)_', '');
  }

  lines.push('## Directory Tree', '', '```text');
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
