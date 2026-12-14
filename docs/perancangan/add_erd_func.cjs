// Add erdKendaraan function to erd.mjs
const fs = require('fs');
let c = fs.readFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/erd.mjs', 'utf8');
c += '\nexport function erdKendaraan() { return "Tabel kendaraan"; }';
fs.writeFileSync('D:/laragon/www/web-parangtritis/docs/perancangan/src/erd.mjs', c);
console.log('Done');
