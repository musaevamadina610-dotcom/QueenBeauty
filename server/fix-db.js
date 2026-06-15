const db = require('better-sqlite3')('queen_beauty.db');

// Delete all non-admin users
db.prepare("DELETE FROM users WHERE role != 'admin'").run();
console.log('All non-admin users deleted.');

// Delete all bookings
db.prepare("DELETE FROM bookings").run();
console.log('All bookings deleted.');

console.log('Database cleaned successfully!');
