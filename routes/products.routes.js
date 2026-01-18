const express = require("express");
const fs = require("fs");
const router = express.Router();

function readDB() {
  return JSON.parse(fs.readFileSync("./db.json", "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));
}

// Get all products
router.get("/", (req, res) => {
  const db = readDB();
  res.json({ success: true, products: db.products });
});

module.exports = router;
