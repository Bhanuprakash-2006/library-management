const express = require("express");
const Transaction = require("../models/Transaction");
const Book = require("../models/Book");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET all transactions
router.get("/", protect, async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("book", "title author")
      .populate("member", "name email")
      .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST borrow a book
router.post("/borrow", protect, async (req, res) => {
  try {
    const { bookId, memberId, dueDate } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: "No copies available" });
    }

    const transaction = await Transaction.create({
      book: bookId,
      member: memberId,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT return a book
router.put("/return/:id", protect, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });
    if (transaction.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    transaction.status = "returned";
    transaction.returnDate = new Date();
    await transaction.save();

    const book = await Book.findById(transaction.book);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
