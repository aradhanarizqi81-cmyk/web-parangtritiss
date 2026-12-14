// Add validate export to svg.mjs
const fs = require('fs');
let c = fs.readFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/svg.mjs', 'utf8');
c += '\nexport function validate(canvas) {\n  const issues = [];\n  for (let i = 0; i < canvas.nodes.length; i++) {\n    for (let j = i + 1; j < canvas.nodes.length; j++) {\n      const a = canvas.nodes[i];\n      const b = canvas.nodes[j];\n      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);\n      const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);\n      if (w > 0 && h > 0) {\n        issues.push({ type: "overlap", nodeA: a.id, nodeB: b.id, x: w, y: h });\n      }\n    }\n  }\n  for (const t of canvas.texts) {\n    if (t.x < -1 || t.y < -1 || t.x + t.w > canvas.w + 1 || t.y + t.h > canvas.h + 1) {\n      issues.push({ type: "text-clip", text: t.s, x: t.x, y: t.y, w: t.w, h: t.h });\n    }\n  }\n  return issues;\n}\n';
fs.writeFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/svg.mjs', c);
console.log('Done');
