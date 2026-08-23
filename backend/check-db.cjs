const Database = require('better-sqlite3');
const db = new Database('database.sqlite');
const results = db.prepare("SELECT * FROM results WHERE date = '04/07/2026'").all();
console.log(JSON.stringify(results, null, 2));
db.close();
