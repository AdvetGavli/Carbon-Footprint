const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root123#",
  database: "carbon_footprint"
});

db.connect((err) => {
  if (err) {
    console.log("❌ MySQL connection failed:", err);
  } else {
    console.log("✅ MySQL connected");
  }
});

app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;

  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
  db.query(sql, [name, email, password], (err, result) => {
    if (err) {
      console.log("Register error:", err);
      return res.status(500).json({ message: "Registration failed" });
    }

    res.json({ message: "Registration successful" });
  });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email=? AND password=?";
  db.query(sql, [email, password], (err, result) => {
    if (err) {
      console.log("Login error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    if (result.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      message: "Login successful",
      user: result[0]
    });
  });
});

app.post("/api/footprint", (req, res) => {
  const { userId, travel, electricity, food } = req.body;

  console.log("Footprint request body:", req.body);

  if (!userId || travel === undefined || electricity === undefined || food === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const travelEmission = Number(travel) * 0.21;
  const electricityEmission = Number(electricity) * 0.5;
  const foodEmission = Number(food) * 2.5;
  const totalEmission = travelEmission + electricityEmission + foodEmission;

  const sql = `
    INSERT INTO footprint_records (user_id, travel, electricity, food, total_emission)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [userId, travel, electricity, food, totalEmission], (err, result) => {
    if (err) {
      console.log("Footprint insert error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    res.json({
      message: "Data saved successfully",
      totalEmission: totalEmission.toFixed(2),
      travelEmission: travelEmission.toFixed(2),
      electricityEmission: electricityEmission.toFixed(2),
      foodEmission: foodEmission.toFixed(2)
    });
  });
});

app.get("/api/history/:userId", (req, res) => {
  const { userId } = req.params;

  const sql = `
    SELECT id, travel, electricity, food, total_emission, created_at
    FROM footprint_records
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.log("History error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    res.json(results);
  });
});

app.get("/api/summary/:userId", (req, res) => {
  const { userId } = req.params;

  const totalSql = `
    SELECT COALESCE(SUM(total_emission), 0) AS totalEmission
    FROM footprint_records
    WHERE user_id = ?
  `;

  const lastSql = `
    SELECT travel, electricity, food
    FROM footprint_records
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 1
  `;

  db.query(totalSql, [userId], (err, totalResult) => {
    if (err) {
      console.log("Summary total error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    db.query(lastSql, [userId], (err, lastResult) => {
      if (err) {
        console.log("Summary last error:", err);
        return res.status(500).json({ message: "Server error" });
      }

      let travelEmission = 0;
      let electricityEmission = 0;
      let foodEmission = 0;

      if (lastResult.length > 0) {
        travelEmission = Number(lastResult[0].travel) * 0.21;
        electricityEmission = Number(lastResult[0].electricity) * 0.5;
        foodEmission = Number(lastResult[0].food) * 2.5;
      }

      res.json({
        totalEmission: Number(totalResult[0].totalEmission).toFixed(2),
        travelEmission: travelEmission.toFixed(2),
        electricityEmission: electricityEmission.toFixed(2),
        foodEmission: foodEmission.toFixed(2)
      });
    });
  });
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});