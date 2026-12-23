#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_ROOT = path.resolve(__dirname, '..');

const KITS = {
  code: {
    label: 'Code (Software Development)',
    summary: '   • Agent otomatis mengikuti alur [1] PRD -> [2] Map -> [3] Plan -> [4] Tickets -> [5]-[10] Per-Ticket.\n',
  },
  video: {
    label: 'Video (Animasi Pelajaran, Lagu, & Clipper)',
    summary: '   • Agent otomatis mengikuti alur [1] Brief -> [2] Scan Aset -> [3] Storyboard/Plan -> [4] Scene & Prompts -> [5]-[7] Build, Preview & Render.\n',
  },
};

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
Agents Kit Installer
Usage:
  npx github:CalvinCandra/agents-kit [options]

Kit Options (pick 1):
  --code                 Install Software Development workflow kit
  --video                Install Video & Animation workflow kit

Platform Options:
  --claude               Install only .claude/ (Claude Code)
  --gemini               Install only .agents/ (Gemini / Antigravity)
  --all                  Install both .claude/ and .agents/
  -h, --help             Show this help message
`);
}

function parseFlags(argv) {
  const kits = new Set();
  const targets = new Set();

  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '--code' || arg === '--coding') {
      kits.add('code');
    } else if (arg === '--video') {
      kits.add('video');
    } else if (arg === '--claude' || arg === '--claude-code') {
      targets.add('claude');
    } else if (arg === '--gemini' || arg === '--antigravity' || arg === '--agents') {
      targets.add('gemini');
    } else if (arg === '--all') {
      targets.add('claude');
      targets.add('gemini');
    } else {
      console.error(`❌ Flag tidak dikenal: ${arg}`);
      printHelp();
      process.exit(1);
    }
  }

  if (kits.size > 1) {
    console.error('❌ Pilih satu kit saja (--code atau --video) agar rules di .agents/ atau .claude/ tidak saling menimpa.');
    process.exit(1);
  }

  return {
    kit: [...kits][0] ?? null,
    targets: [...targets],
  };
}

async function promptMissingSelections(parsed) {
  let { kit, targets } = parsed;
  if (kit && targets.length > 0) return { kit, targets };

  if (!input.isTTY) {
    console.error('❌ Flag belum lengkap pada mode non-interaktif. Sertakan --code atau --video, serta --claude, --gemini, atau --all.');
    process.exit(1);
  }

  const rl = readline.createInterface({ input, output });
  try {
    if (!kit) {
      console.log('\nPilih Kit yang ingin diinstal:');
      console.log('  1) Code (Software Development)');
      console.log('  2) Video (Animasi Pelajaran, Lagu, & Clipper)');

      const ans = (await rl.question('\nPilihan Kit [1/2]: ')).trim().toLowerCase();
      if (ans === '1' || ans === 'code' || ans === 'coding') kit = 'code';
      else if (ans === '2' || ans === 'video') kit = 'video';
      else {
        console.error('❌ Pilihan kit tidak valid. Jalankan ulang dan pilih 1 atau 2.');
        process.exit(1);
      }
    }

    if (targets.length === 0) {
      console.log('\nPilih folder Platform AI yang ingin diinstal:');
      console.log('  1) Claude Code (.claude/)');
      console.log('  2) Gemini / Antigravity (.agents/)');
      console.log('  3) Keduanya (.claude/ & .agents/)');

      const ans = (await rl.question('\nPilihan Platform [1/2/3]: ')).trim().toLowerCase();
      if (ans === '1' || ans === 'claude') targets = ['claude'];
      else if (ans === '2' || ans === 'gemini') targets = ['gemini'];
      else if (ans === '3' || ans === 'all') targets = ['claude', 'gemini'];
      else {
        console.error('❌ Pilihan platform tidak valid. Jalankan ulang dan pilih 1, 2, atau 3.');
        process.exit(1);
      }
    }

    return { kit, targets };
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

function installTarget(kitKey, targetKey, targetDir) {
  const cfg = TARGETS[targetKey];
  const srcRoot = path.join(PACKAGE_ROOT, kitKey, cfg.folder);
  const destRoot = path.join(targetDir, cfg.folder);

  if (!fs.existsSync(srcRoot)) {
    console.error(`❌ Error: Folder sumber ${kitKey}/${cfg.folder}/ tidak ditemukan di dalam paket.`);
    process.exit(1);
  }

  if (path.resolve(targetDir) === path.resolve(PACKAGE_ROOT) || path.resolve(srcRoot) === path.resolve(destRoot)) {
    console.log(`ℹ️  Kamu sedang berada di dalam repository agents-kit. Jalankan perintah ini di folder project tujuan.`);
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
  const parsed = parseFlags(process.argv.slice(2));
  const { kit, targets } = await promptMissingSelections(parsed);

  console.log(`\n🚀 Menginstal Agents Kit [${KITS[kit].label}] ke: ${targetDir}`);
  let installedAny = false;
  for (const targetKey of targets) {
    console.log(`\n[${TARGETS[targetKey].label}]`);
    if (installTarget(kit, targetKey, targetDir)) {
      installedAny = true;
    }
  }

  if (installedAny) {
    console.log('\n✅ Selesai! Agents Kit siap digunakan.');
    console.log('   Gunakan perintah bawaan (/plan, /grill-me, /compact, dll) atau chat biasa:');
    console.log(KITS[kit].summary);
  }
}

main().catch((err) => {
  console.error('❌ Terjadi kesalahan saat instalasi:', err);
  process.exit(1);
});
