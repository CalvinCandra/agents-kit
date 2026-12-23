#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_ROOT = path.resolve(__dirname, '..');

const TARGETS = {
  claude: {
    folder: '.claude',
    label: 'Claude Code (.claude/)',
    systemSubfolders: ['rules', 'skills', 'scripts'],
    rootFiles: ['CLAUDE.md'],
  },
  gemini: {
    folder: '.agents',
    label: 'Gemini / Antigravity (.agents/)',
    systemSubfolders: ['rules', 'skills', 'scripts'],
    rootFiles: [],
  },
};

function printHelp() {
  console.log(`
Agent Kit Installer
Usage:
  npx github:CalvinCandra/agents-kit [options]

Options:
  --claude               Install only .claude/ (Claude Code)
  --gemini               Install only .agents/ (Gemini / Antigravity)
  --all                  Install both .claude/ and .agents/
  -h, --help             Show this help message
`);
}

function parseFlags(argv) {
  const selected = new Set();
  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '--claude' || arg === '--claude-code') {
      selected.add('claude');
    } else if (arg === '--gemini' || arg === '--antigravity' || arg === '--agents') {
      selected.add('gemini');
    } else if (arg === '--all') {
      selected.add('claude');
      selected.add('gemini');
    } else {
      console.error(`❌ Flag tidak dikenal: ${arg}`);
      printHelp();
      process.exit(1);
    }
  }
  return [...selected];
}

async function promptSelection() {
  if (!input.isTTY) {
    console.error('❌ Tidak ada flag target pada mode non-interaktif. Gunakan --claude, --gemini, atau --all.');
    process.exit(1);
  }

  const rl = readline.createInterface({ input, output });
  try {
    console.log('\nPilih folder Agent Kit yang ingin diinstal:');
    console.log('  1) Claude Code (.claude/)');
    console.log('  2) Gemini / Antigravity (.agents/)');
    console.log('  3) Keduanya (.claude/ & .agents/)');

    const answer = (await rl.question('\nPilihan [1/2/3]: ')).trim();
    if (answer === '1' || answer.toLowerCase() === 'claude') return ['claude'];
    if (answer === '2' || answer.toLowerCase() === 'gemini') return ['gemini'];
    if (answer === '3' || answer.toLowerCase() === 'all') return ['claude', 'gemini'];

    console.error('❌ Pilihan tidak valid. Jalankan ulang dan pilih 1, 2, atau 3.');
    process.exit(1);
  } finally {
    rl.close();
  }
}

function copyMissingOnly(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      copyMissingOnly(srcPath, destPath);
    } else if (!fs.existsSync(destPath)) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function installTarget(key, targetDir) {
  const cfg = TARGETS[key];
  const srcRoot = path.join(PACKAGE_ROOT, cfg.folder);
  const destRoot = path.join(targetDir, cfg.folder);

  if (!fs.existsSync(srcRoot)) {
    console.error(`❌ Error: Folder sumber ${cfg.folder}/ tidak ditemukan di dalam paket.`);
    process.exit(1);
  }

  if (path.resolve(srcRoot) === path.resolve(destRoot)) {
    console.log(`ℹ️  Kamu sedang berada di dalam repository agents-kit (${cfg.folder}/). Jalankan di folder project tujuan.`);
    return false;
  }

  fs.mkdirSync(destRoot, { recursive: true });

  for (const file of cfg.rootFiles) {
    const srcFile = path.join(srcRoot, file);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(destRoot, file));
      console.log(`  ✔ ${cfg.folder}/${file} berhasil dipasang/diperbarui.`);
    }
  }

  for (const folder of cfg.systemSubfolders) {
    const srcSub = path.join(srcRoot, folder);
    const destSub = path.join(destRoot, folder);
    if (fs.existsSync(srcSub)) {
      fs.cpSync(srcSub, destSub, { recursive: true, force: true });
      console.log(`  ✔ ${cfg.folder}/${folder}/ berhasil dipasang/diperbarui.`);
    }
  }

  const srcDocs = path.join(srcRoot, 'docs');
  const destDocs = path.join(destRoot, 'docs');
  copyMissingOnly(srcDocs, destDocs);
  fs.mkdirSync(path.join(destDocs, 'plans'), { recursive: true });
  console.log(`  ✔ ${cfg.folder}/docs/ siap (dokumen kerja yang sudah ada tetap aman).`);
  return true;
}

async function main() {
  const targetDir = process.cwd();
  let selected = parseFlags(process.argv.slice(2));
  if (selected.length === 0) {
    selected = await promptSelection();
  }

  console.log(`\n🚀 Menginstal Agent Kit ke: ${targetDir}`);
  let installedAny = false;
  for (const key of selected) {
    console.log(`\n[${TARGETS[key].label}]`);
    if (installTarget(key, targetDir)) {
      installedAny = true;
    }
  }

  if (installedAny) {
    console.log('\n✅ Selesai! Agent Kit siap digunakan.');
    console.log('   Gunakan perintah bawaan (/plan, /clear, /code-review, /grill-me, dll) atau chat biasa:');
    console.log('   • Agent otomatis mengikuti alur [1] PRD -> [2] Map -> [3] Plan -> [4] Tickets -> [5]-[10] Per-Ticket.\n');
  }
}

main().catch((err) => {
  console.error('❌ Terjadi kesalahan saat instalasi:', err);
  process.exit(1);
});
