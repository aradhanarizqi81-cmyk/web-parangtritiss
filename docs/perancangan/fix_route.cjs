// Fix route.mjs - add pointsToPath export
const fs = require('fs');
let c = fs.readFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/route.mjs', 'utf8');
let newContent = c.replace(
  'export function rectOverlap(a, b, pad = 0) {',
  'export function pointsToPath(pts) {\n  return pts.map(function(p) { return "M" + p.x + "," + p.y; }).join("L");\n}\n\\nexport function rectOverlap(a, b, pad = 0) {'
);
fs.writeFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/route.mjs', newContent);
console.log('Done');
