const activityModel = require("../models/activityModel");

exports.addActivity = (req, res) => {
  const { user_id, type, value } = req.body;

  activityModel.addActivity([user_id, type, value], (err) => {
    if (err) return res.status(500).send(err);
    res.send("Activity Added ✅");
  });
};