#!/usr/bin/env node
// 把 npm 安装的 three 构建产物复制到 vendor/，供 studio/*.js 以相对路径离线 import。
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'node_modules/three/build');
const dst = resolve(root, 'vendor');
mkdirSync(dst, { recursive: true });

for (const f of ['three.module.js', 'three.core.js']) {
  const from = resolve(src, f);
  if (!existsSync(from)) {
    console.error(`缺少 ${from}，请先执行 npm install`);
    process.exit(1);
  }
  copyFileSync(from, resolve(dst, f));
  console.log('copied', f);
}
