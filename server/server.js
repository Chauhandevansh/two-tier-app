const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Path to JSON file
const DATA_FILE = path.join(__dirname, "data.json");

// Helper: Load data
function loadData() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    return []; // If file doesn’t exist, start fresh
  }
}

// Helper: Save data
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ------------------- ROUTES -------------------

// Get all records
app.get("/api/records", (req, res) => {
  const records = loadData();
  res.json(records);
});

// Add a record
app.post("/api/records", (req, res) => {
  const { name, value } = req.body;
  if (!name || !value) {
    return res.status(400).json({ error: "Name and value are required" });
  }

  const records = loadData();
  const newRecord = {
    id: Date.now().toString(),
    name,
    value,
  };
  records.push(newRecord);
  saveData(records);

  res.status(201).json(newRecord);
});

// Delete a record by ID
app.delete("/api/records/:id", (req, res) => {
  const { id } = req.params;
  let records = loadData();

  const newRecords = records.filter((record) => record.id !== id);
  if (newRecords.length === records.length) {
    return res.status(404).json({ error: "Record not found" });
  }

  saveData(newRecords);
  res.json({ message: "Record deleted successfully" });
});

// ---------------------------------------------

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
