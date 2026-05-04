import express from "express";
import auth from "../middleware/auth.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();
console.log("📦 transactions route file loaded");


// POST /transactions
router.post("/", auth, async (req, res) =>  {
  try {
    const transaction = await Transaction.create({
  ...req.body,
  userId: req.user.userId
});
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ GET all transactions
router.get("/", auth, async (req, res) =>  {
  try {
    const transactions = await Transaction.find({
  userId: req.user.userId
});
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// DELETE /transactions/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

   await Transaction.findOneAndDelete({
  _id: id,
  userId: req.user.userId
});

    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPDATE /transactions/:id (12-hour rule)
router.put("/:id", auth, async (req, res) => {
  try {
   const transaction = await Transaction.findOne({
  _id: req.params.id,
  userId: req.user.userId
});

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    // ⏱️ 12-hour rule
    const now = new Date();
    const createdAt = new Date(transaction.createdAt);
    const hoursDiff = (now - createdAt) / (1000 * 60 * 60);

    if (hoursDiff > 12) {
      return res.status(403).json({
        message: "Editing allowed only within 12 hours"
      });
    }

    const updated = await Transaction.findOneAndUpdate(
  {
    _id: req.params.id,
    userId: req.user.userId
  },
  req.body,
  { new: true }
);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});




export default router;
