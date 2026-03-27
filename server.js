const express = require("express");
const cors = require("cors");

// ✅ ADD THIS LINE
require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server Running ✅");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});