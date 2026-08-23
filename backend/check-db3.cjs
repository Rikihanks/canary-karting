const Database = require('better-sqlite3');
const db = new Database('database.sqlite');
const calendar = db.prepare("SELECT * FROM calendar").all();
console.log('All calendar entries:', JSON.stringify(calendar, null, 2));
db.close();
