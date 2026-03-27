const userModel = require("../models/userModel");

exports.register = (req, res) => {
  const { name, email, password } = req.body;

  userModel.registerUser([name, email, password], (err) => {
    if (err) return res.status(500).send(err);
    res.send("User Registered ✅");
  });
};