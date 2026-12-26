#!/usr/bin/env node
/**
 * 给子页面（setu / zrsetu / acg）注入共用深浅色主题：
 *   - 首帧前应用主题：/js/theme-init.js
 *   - 主题样式与悬浮切换按钮：/css/subpage-theme.css + /js/subpage-theme.js
 * 幂等：重复执行不会重复注入。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIRS = ['setu', 'zrsetu', 'acg'];

const HEAD_SNIPPET =
  '<link rel="stylesheet" href="/css/subpage-theme.css">\n' +
  '<script src="/js/theme-init.js"></script>\n';
const BODY_SNIPPET = '<script src="/js/subpage-theme.js" defer></script>\n';
const MARKER = 'subpage-theme.css';

let changed = 0;
let skipped = 0;
const warnings = [];

for (const dir of DIRS) {
  const absDir = path.join(ROOT, dir);
  const files = fs.readdirSync(absDir).filter(f => f.endsWith('.html'));
  for (const file of files) {
    const filePath = path.join(absDir, file);
    let html = fs.readFileSync(filePath, 'utf8');
    if (html.includes(MARKER)) {
      skipped++;
      continue;
    }
    if (!/<\/head>/i.test(html) || !/<\/body>/i.test(html)) {
      warnings.push(`跳过（缺少 </head> 或 </body>）：${dir}/${file}`);
      continue;
    }
    html = html.replace(/<\/head>/i, match => HEAD_SNIPPET + match);
    html = html.replace(/<\/body>/i, match => BODY_SNIPPET + match);
    fs.writeFileSync(filePath, html, 'utf8');
    changed++;
  }
}

console.log(`已注入: ${changed} 个页面，跳过已注入: ${skipped} 个页面`);
if (warnings.length) {
  console.log(warnings.join('\n'));
  process.exitCode = 1;
}
