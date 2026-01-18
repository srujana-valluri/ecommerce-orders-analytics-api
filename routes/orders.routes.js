const express = require("express");
const fs = require("fs");
const router = express.Router();

function readDB() {
  return JSON.parse(fs.readFileSync("./db.json", "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));
}

// 1️⃣ Create Order
router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const db = readDB();

  const product = db.products.find(p => p.id == productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const totalAmount = product.price * quantity;

  const newOrder = {
    id: db.orders.length + 1,
    productId,
    quantity,
    totalAmount,
    status: "placed",
    createdAt: new Date().toISOString().slice(0, 10)
  };

  product.stock -= quantity;
  db.orders.push(newOrder);

  writeDB(db);

  res.status(201).json({ success: true, order: newOrder });
});

// 2️⃣ Get All Orders
router.get("/", (req, res) => {
  const db = readDB();
  res.json({ success: true, orders: db.orders });
});

// 3️⃣ Cancel Order
router.delete("/:orderId", (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status === "cancelled") return res.status(400).json({ message: "Already cancelled" });

  const today = new Date().toISOString().slice(0, 10);
  if (order.createdAt !== today) {
    return res.status(400).json({ message: "Cancellation not allowed" });
  }

  order.status = "cancelled";

  const product = db.products.find(p => p.id == order.productId);
  product.stock += order.quantity;

  writeDB(db);
  res.json({ success: true, message: "Order cancelled" });
});

// 4️⃣ Change Order Status
router.patch("/change-status/:orderId", (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "cancelled" || order.status === "delivered") {
    return res.status(400).json({ message: "Cannot change status" });
  }

  if (order.status === "placed") order.status = "shipped";
  else if (order.status === "shipped") order.status = "delivered";

  writeDB(db);
  res.json({ success: true, order });
});

module.exports = router;
