import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExpenses, deleteExpense, initializeSampleData } from '../utils/storage';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState('all'); // all, today, week, month

  useEffect(() => {
    initializeSampleData();
    loadExpenses();
  }, []);

  const loadExpenses = () => {
    const allExpenses = getExpenses();
    setExpenses(allExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
      loadExpenses();
    }
  };

  const getFilteredExpenses = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      
      switch (filter) {
        case 'today':
          return expenseDate >= today;
        case 'week':
          const weekAgo = new Date(today);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return expenseDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(today);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return expenseDate >= monthAgo;
        default:
          return true;
      }
    });
  };

  const filteredExpenses = getFilteredExpenses();
  const totalAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const getCategoryIcon = (category) => {
    const icons = {
      food: '🍔',
      transport: '🚗',
      bills: '📄',
      entertainment: '🎬',
      shopping: '🛍️',
      investment: '💹',
      receipt: '🧾',
      budget: '💰'
    };
    return icons[category?.toLowerCase()] || '💵';
  };

  return (
    <div className="dashboard">
      <div className="summary-card">
        <div className="summary-header">
          <h3>Total Spending</h3>
          <select 
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
        <div className="total-amount">${totalAmount.toFixed(2)}</div>
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-label">Transactions</span>
            <span className="stat-value">{filteredExpenses.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Average</span>
            <span className="stat-value">
              ${filteredExpenses.length > 0 ? (totalAmount / filteredExpenses.length).toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
      </div>

      <div className="section-header">
        <h3>Recent Expenses</h3>
        <button className="btn btn-primary btn-add" onClick={() => navigate('/new-expense')}>
          + Add New
        </button>
      </div>

      <div className="expenses-list">
        {filteredExpenses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <p>No expenses found</p>
            <button className="btn btn-primary" onClick={() => navigate('/new-expense')}>
              Add Your First Expense
            </button>
          </div>
        ) : (
          filteredExpenses.map(expense => (
            <div key={expense.id} className="expense-item">
              <div className="expense-icon">
                {getCategoryIcon(expense.category)}
              </div>
              <div className="expense-details">
                <div className="expense-title">{expense.title}</div>
                <div className="expense-meta">
                  {expense.category && <span className="expense-category">{expense.category}</span>}
                  <span className="expense-date">{new Date(expense.date).toLocaleDateString()}</span>
                </div>
                {expense.tags && expense.tags.length > 0 && (
                  <div className="expense-tags">
                    {expense.tags.map(tag => (
                      <span key={tag} className="expense-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="expense-right">
                <div className="expense-amount">${expense.amount.toFixed(2)}</div>
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(expense.id)}
                  title="Delete expense"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="quick-actions">
        <button className="action-card" onClick={() => navigate('/reports')}>
          <span className="action-icon">📊</span>
          <span className="action-label">View Reports</span>
        </button>
        <button className="action-card" onClick={() => navigate('/new-expense')}>
          <span className="action-icon">💰</span>
          <span className="action-label">Add Budget</span>
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
