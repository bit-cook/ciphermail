import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import en from '../static/mail/shared/i18n/locales/en.js';
import zhCN from '../static/mail/shared/i18n/locales/zh-CN.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'vendor') continue;
      walk(full);
    } else if (/\.(js|html)$/.test(entry.name)) {
      files.push(full);
    }
  }
}
walk(path.join(root, 'static/mail'));
walk(path.join(root, 'templates/mail'));

const used = new Map();
const call = /\btr\(\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g;
const attr = /data-i18n(?:-attr)?="([^"]+)"/g;
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(call)) {
    const key = match[1]
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\\\/g, '\\');
    used.set(key, file);
  }
  for (const match of text.matchAll(attr)) {
    if (match[0].startsWith('data-i18n-attr')) {
      for (const part of match[1].split(';')) {
        const key = part.slice(part.indexOf(':') + 1).trim();
        if (key) used.set(key, file);
      }
    } else {
      used.set(match[1], file);
    }
  }
}

const errors = [];
for (const [key, file] of used) {
  if (!(key in en)) errors.push(`missing en key: ${key} (${path.relative(root, file)})`);
  if (!(key in zhCN)) errors.push(`missing zh-CN key: ${key} (${path.relative(root, file)})`);
}
for (const key of Object.keys(en)) {
  if (!(key in zhCN)) errors.push(`zh-CN missing key: ${key}`);
  const placeholders = value => [...String(value).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  if (JSON.stringify(placeholders(en[key])) !== JSON.stringify(placeholders(zhCN[key])))
    errors.push(`placeholder mismatch: ${key}`);
}
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  if (text.includes("'en-GB'") && !file.endsWith(path.join('i18n', 'core.js')))
    errors.push(`hardcoded en-GB: ${path.relative(root, file)}`);
}
for (const name of ['auth.html', 'inbox.html', 'locked.html']) {
  const text = fs.readFileSync(path.join(root, 'templates/mail', name), 'utf8');
  if (!text.includes('<html lang="zh-CN"')) errors.push(`default lang is not zh-CN: ${name}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`i18n ok: ${Object.keys(en).length} keys, ${used.size} used keys`);
