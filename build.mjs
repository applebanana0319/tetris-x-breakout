// Zero-dependency static bundler: merges index.html + style.css + src/*.js into a single self-contained dist/index.html
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

const moduleOrder = [
  'src/engine.js',
  'src/td.js',
  'src/audio.js',
  'src/td-renderer.js',
  'src/renderer.js',
  'src/bots.js',
  'src/main.js',
];

function stripModuleSyntax(code) {
  return code
    // Remove multi-line or single-line import statements
    .replace(/^\s*import\s[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
    // Strip leading export keyword
    .replace(/^(\s*)export\s+(?=(const|let|var|function|class)\b)/gm, '$1');
}

const bundledJs = [
  '(() => {',
  "  'use strict';",
  ...moduleOrder.map((file) => {
    const raw = fs.readFileSync(path.join(root, file), 'utf8');
    return `\n  // ===== ${file} =====\n${stripModuleSyntax(raw)}`;
  }),
  '})();',
].join('\n');

// Syntax-validate the bundled JS before emitting
new Function(bundledJs);

const singleHtml = html
  .replace(
    /<link\s+rel="stylesheet"\s+href="\.\/style\.css(?:\?v=[\w.-]+)?"\s*\/>/,
    `<style>\n${css}\n  </style>`
  )
  .replace(
    /<script\s+type="module"\s+src="\.\/src\/main\.js(?:\?v=[\w.-]+)?"><\/script>/,
    `<script>\n${bundledJs}\n  </script>`
  );

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), singleHtml, 'utf8');
console.log(`Built dist/index.html (${singleHtml.length} bytes) — JS syntax verified!`);
