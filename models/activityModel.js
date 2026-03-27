const db = require("../config/db");

exports.addActivity = (data, callback) => {
  const sql = "INSERT INTO activity (user_id, type, value) VALUES (?, ?, ?)";
  db.query(sql, data, callback);
};