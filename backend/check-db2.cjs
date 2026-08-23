const Database = require('better-sqlite3');
const db = new Database('database.sqlite');
const calendar = db.prepare("SELECT * FROM calendar WHERE fecha = '04/07/2026'").all();
console.log('Calendar:', JSON.stringify(calendar, null, 2));
const pilots = db.prepare("SELECT * FROM pilots WHERE name = 'Miguel Mesa'").all();
console.log('Pilots:', JSON.stringify(pilots, null, 2));
db.close();
