// LocalStorage utility functions for managing expenses

export const getExpenses = () => {
  const expenses = localStorage.getItem('expenses');
  return expenses ? JSON.parse(expenses) : [];
};

export const saveExpense = (expense) => {
  const expenses = getExpenses();
  const newExpense = {
    ...expense,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()
  };
  expenses.push(newExpense);
  localStorage.setItem('expenses', JSON.stringify(expenses));
  return newExpense;
};

export const updateExpense = (id, updatedExpense) => {
  const expenses = getExpenses();
  const index = expenses.findIndex(exp => exp.id === id);
  if (index !== -1) {
    expenses[index] = { ...expenses[index], ...updatedExpense };
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }
};

export const deleteExpense = (id) => {
  const expenses = getExpenses();
  const filtered = expenses.filter(exp => exp.id !== id);
  localStorage.setItem('expenses', JSON.stringify(filtered));
};

// Generate sample data if no expenses exist
export const initializeSampleData = () => {
  const existing = getExpenses();
  if (existing.length === 0) {
    const categories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Shopping', 'Investment', 'Receipt', 'Budget'];
    const paymentMethods = ['Cash', 'Credit Card', 'Debit Card', 'Digital Wallet'];
    const sampleExpenses = [];
    
    // Generate 30 days of sample data
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Add 1-3 expenses per day
      const numExpenses = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < numExpenses; j++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        sampleExpenses.push({
          id: `sample-${i}-${j}`,
          title: `${category} Expense ${i + 1}`,
          amount: Math.floor(Math.random() * 500) + 10,
          category: category.toLowerCase(),
          date: date.toISOString().split('T')[0],
          paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          isRecurring: Math.random() > 0.8,
          isMonthly: Math.random() > 0.7,
          tags: [category.toLowerCase()],
          notes: `Sample ${category.toLowerCase()} expense`,
          createdAt: date.toISOString()
        });
      }
    }
    
    localStorage.setItem('expenses', JSON.stringify(sampleExpenses));
  }
};
