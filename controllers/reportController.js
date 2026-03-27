const db = require("../config/db");

exports.getReport = (req, res) => {
  const user_id = req.params.user_id;

  const sql = "SELECT * FROM activity WHERE user_id = ?";
  db.query(sql, [user_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
};