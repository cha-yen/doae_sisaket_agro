import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const GAS_DIR = path.join(ROOT, 'gas');
const OUT_DIR = path.join(ROOT, 'dist-gas');
const OUT_FILE = path.join(OUT_DIR, 'Code.gs');

const files = fs.readdirSync(GAS_DIR)
  .filter(f => f.endsWith('.gs'))
  .sort((a, b) => a.localeCompare(b));

if (files.length === 0) {
  throw new Error('No .gs source files found in gas/');
}

const chunks = files.map(f => fs.readFileSync(path.join(GAS_DIR, f), 'utf-8').replace(/\r\n/g, '\n').trim());
const combined = chunks.join('\n\n') + '\n';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, combined, 'utf-8');
console.log(`Built ${path.relative(ROOT, OUT_FILE)} from ${files.length} modular gas/*.gs files (${combined.split('\n').length} lines)`);
