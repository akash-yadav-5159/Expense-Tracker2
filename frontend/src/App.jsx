import React, { useState, useEffect } from 'react';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [itemName, setItemName] = useState('');
  const [itemCost, setItemCost] = useState('');
  const [itemCategory, setItemCategory] = useState('Food');
  
  // --- NEW: Editing State ---
  const [editId, setEditId] = useState(null); 

  useEffect(() => {
    fetch('https://expense-tracker2-2qbn.onrender.com/api/expenses')
      .then((response) => response.json())
      .then((data) => setExpenses(data))
      .catch((error) => console.log('Error fetching data:', error));
  }, []);

  const totalBalance = expenses.reduce((total, item) => total + item.cost, 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (itemName === '' || itemCost === '') return;

    const expenseData = {
      name: itemName,
      cost: parseFloat(itemCost),
      category: itemCategory
    };

    try {
      if (editId) {
        // UPDATE Existing Expense
        const response = await fetch(`https://expense-tracker2-2qbn.onrender.com/api/expenses/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expenseData),
        });
        const updatedExpense = await response.json();
        
        // Update the screen list
        setExpenses(expenses.map(exp => exp._id === editId ? updatedExpense : exp));
        setEditId(null); // Close edit mode
      } else {
        // ADD New Expense
        const response = await fetch('https://expense-tracker2-2qbn.onrender.com/api/expenses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expenseData),
        });
        const savedExpense = await response.json();
        setExpenses([...expenses, savedExpense]);
      }

      // Clear the form
      setItemName('');
      setItemCost('');
      setItemCategory('Food');
    } catch (error) {
      console.log('Error saving expense:', error);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await fetch(`https://expense-tracker2-2qbn.onrender.com/api/expenses/${id}`, {
        method: 'DELETE',
      });
      setExpenses(expenses.filter((expense) => expense._id !== id));
    } catch (error) {
      console.log('Error deleting expense:', error);
    }
  };

  // --- NEW: Set form for editing ---
  const handleEditClick = (expense) => {
    setItemName(expense.name);
    setItemCost(expense.cost);
    setItemCategory(expense.category || 'Other');
    setEditId(expense._id);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
        
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
          Expense Tracker
        </h1>
        
        <div className="bg-blue-50 p-6 rounded-lg text-center mb-6 border border-blue-100">
          <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Expenses</p>
          <h2 className="text-5xl font-bold text-gray-800">₹ {totalBalance}</h2>
        </div>

        <form onSubmit={handleSubmit} className="mb-6 space-y-3">
          <input 
            type="text" 
            placeholder="What did you buy? (e.g. Pizza)" 
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:border-blue-500"
          />
          <input 
            type="number" 
            placeholder="How much? (e.g. 500)" 
            value={itemCost}
            onChange={(e) => setItemCost(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:border-blue-500"
          />
          
          <select 
            value={itemCategory} 
            onChange={(e) => setItemCategory(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
          >
            <option value="Food">🍔 Food</option>
            <option value="Travel">🚗 Travel</option>
            <option value="Shopping">🛍️ Shopping</option>
            <option value="Rent">🏠 Rent</option>
            <option value="Other">✨ Other</option>
          </select>

          <button type="submit" className={`w-full font-bold py-3 px-4 rounded-lg transition duration-200 text-white ${editId ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {editId ? '✓ Update Expense' : '+ Add Expense'}
          </button>
          
          {/* Cancel Edit Button */}
          {editId && (
            <button 
              type="button" 
              onClick={() => {
                setEditId(null);
                setItemName('');
                setItemCost('');
                setItemCategory('Food');
              }} 
              className="w-full bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-200 mt-2"
            >
              Cancel
            </button>
          )}
        </form>

        <div>
          <h3 className="text-lg font-bold text-gray-700 mb-3">Recent History</h3>
          
          {expenses.length === 0 && (
            <p className="text-gray-400 text-center text-sm py-4">No expenses yet. Add one above!</p>
          )}

          <ul className="space-y-3">
            {expenses.map((expense) => (
              <li key={expense._id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                <div className="flex flex-col w-full pr-4">
                  <span className="font-medium text-gray-700">{expense.name}</span>
                  <span className="text-xs text-blue-500 bg-blue-100 w-max px-2 py-1 rounded mt-1 font-semibold">
                    {expense.category || 'Other'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-red-500 mr-2">₹ {expense.cost}</span>
                  
                  {/* --- NEW: Edit Button --- */}
                  <button 
                    onClick={() => handleEditClick(expense)}
                    className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500 transition"
                  >
                    ✎
                  </button>

                  <button 
                    onClick={() => handleDeleteExpense(expense._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                  >
                    X
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}

export default App;