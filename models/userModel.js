const db = require("../config/db");

exports.registerUser = (data, callback) => {
  const sql = "INSERT INTO user (name, email, password) VALUES (?, ?, ?)";
  db.query(sql, data, callback);
};