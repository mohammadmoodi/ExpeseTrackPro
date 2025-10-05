import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveExpense } from '../utils/storage';
import './NewExpense.css';

function NewExpense() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: '',
    isRecurring: false,
    isMonthly: false,
    tags: [],
    notes: ''
  });

  const availableTags = ['food', 'transport', 'bills', 'entertainment', 'shopping', 'receipt', 'budget', 'investment'];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) {
      alert('Please fill in title and amount');
      return;
    }

    const expense = {
      ...formData,
      amount: parseFloat(formData.amount),
      category: formData.category || formData.tags[0] || 'other'
    };

    saveExpense(expense);
    alert('Expense saved successfully!');
    navigate('/dashboard');
  };

  return (
    <div className="new-expense">
      <form onSubmit={handleSubmit} className="expense-form">
        <div className="form-group">
          <input
            type="text"
            name="title"
            placeholder="Expense Title"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <input
            type="text"
            name="category"
            placeholder="Category or Description"
            value={formData.category}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-row">
          <label className="toggle-label">
            <span>Recurring expense?</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                name="isRecurring"
                checked={formData.isRecurring}
                onChange={handleInputChange}
              />
              <span className="toggle-slider"></span>
            </label>
          </label>
        </div>

        <div className="form-row split">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              placeholder="$100"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>

        <div className="form-row split">
          <div className="form-group">
            <label>Payment Method</label>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleInputChange}
            >
              <option value="">Select</option>
              <option value="cash">Cash</option>
              <option value="credit">Credit Card</option>
              <option value="debit">Debit Card</option>
              <option value="digital">Digital Wallet</option>
            </select>
          </div>
          <div className="form-group">
            <label className="toggle-label-small">
              <span>Monthly</span>
              <label className="toggle-switch small">
                <input
                  type="checkbox"
                  name="isMonthly"
                  checked={formData.isMonthly}
                  onChange={handleInputChange}
                />
                <span className="toggle-slider"></span>
              </label>
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Tags:</label>
          <div className="tags-container">
            {availableTags.map(tag => (
              <button
                key={tag}
                type="button"
                className={`tag-btn ${formData.tags.includes(tag) ? 'active' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Notes:</label>
          <textarea
            name="notes"
            placeholder="Add any additional notes..."
            value={formData.notes}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-submit">
            💾 Save Expense
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewExpense;
