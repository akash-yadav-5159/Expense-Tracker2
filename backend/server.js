require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const Expense = require('./models/Expense');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Success: Connected to MongoDB Safe Box! 🥳'))
  .catch((err) => console.log('Error connecting to database:', err));

// 1. ADD an expense
app.post('/api/expenses', async (req, res) => {
  try {
    const newExpense = new Expense({
      name: req.body.name,
      cost: req.body.cost,
      category: req.body.category
    });
    const savedExpense = await newExpense.save();
    res.json(savedExpense);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add expense' });
  }
});

// 2. GET all expenses
app.get('/api/expenses', async (req, res) => {
  try {
    const allExpenses = await Expense.find();
    res.json(allExpenses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// 3. DELETE an expense
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

// 4. --- NEW: UPDATE an expense (PUT request) ---
app.put('/api/expenses/:id', async (req, res) => {
  try {
    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id, 
      {
        name: req.body.name,
        cost: req.body.cost,
        category: req.body.category
      }, 
      { new: true } // Ye ensure karta hai ki updated data return ho
    );
    res.json(updatedExpense);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Kitchen is open and running on http://localhost:${PORT}`);
});