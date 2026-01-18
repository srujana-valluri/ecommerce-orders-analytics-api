const express = require("express");
const fs = require("fs");
const router = express.Router();

function readDB() {
  return JSON.parse(fs.readFileSync("./db.json", "utf-8"));
}

// 1️⃣ All Orders
router.get("/allorders", (req, res) => {
  const db = readDB();
  const orders = [];
  db.orders.forEach(o => orders.push(o));
  res.json({ count: orders.length, orders });
});

// 2️⃣ Cancelled Orders
router.get("/cancelled-orders", (req, res) => {
  const db = readDB();
  const cancelled = db.orders.filter(o => o.status === "cancelled");
  res.json({ count: cancelled.length, orders: cancelled });
});

// 3️⃣ Shipped Orders
router.get("/shipped", (req, res) => {
  const db = readDB();
  const shipped = db.orders.filter(o => o.status === "shipped");
  res.json({ count: shipped.length, orders: shipped });
});

// 4️⃣ Revenue by Product
router.get("/total-revenue/:productId", (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id == req.params.productId);

  if (!product) return res.status(404).json({ message: "Product not found" });

  const orders = db.orders.filter(o => o.productId == product.id && o.status !== "cancelled");

  const totalRevenue = orders.reduce((sum, o) => {
    return sum + (o.quantity * product.price);
  }, 0);

  res.json({ productId: product.id, totalRevenue });
});

// 5️⃣ Overall Revenue
router.get("/alltotalrevenue", (req, res) => {
  const db = readDB();

  const validOrders = db.orders.filter(o => o.status !== "cancelled");

  const totalRevenue = validOrders.reduce((sum, o) => {
    const product = db.products.find(p => p.id == o.productId);
    return sum + (o.quantity * product.price);
  }, 0);

  res.json({ totalRevenue });
});

module.exports = router;
