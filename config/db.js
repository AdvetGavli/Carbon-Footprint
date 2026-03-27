const mysql = require("mysql2");

console.log("DB file loaded...");

const db = mysql.createConnection({
  host: "localhost",
  user: "carbon_user",   // ✅ CHANGE THIS
  password: "1234",      // ✅ USE THIS PASSWORD
  database: "carbon_db"
});

db.connect((err) => {
  if (err) {
    console.log("❌ DB Connection Error:");
    console.log(err);
    return;
  }
  console.log("✅ MySQL Connected");
});

module.exports = db;