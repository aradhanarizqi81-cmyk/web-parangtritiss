// Fix doc.mjs - remove unused erd imports
const fs = require('fs');
let c = fs.readFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/doc.mjs', 'utf8');
// Remove the erd import line
c = c.replace("import { erdKonsep, erdPengguna, erdTiket, erdKendaraan, erdPromo } from \"./erd.mjs\";", "");
// Also remove the blank line it might leave
c = c.replace(/\n\n\"/, '\n\"');
fs.writeFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/doc.mjs', c);
console.log('Done');
