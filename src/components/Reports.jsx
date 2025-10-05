import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';
import { getExpenses } from '../utils/storage';
import './Reports.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const allExpenses = getExpenses();
    setExpenses(allExpenses);
    
    // Set default date range to last 30 days
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  const getFilteredExpenses = () => {
    if (!startDate || !endDate) return expenses;
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= new Date(startDate) && expenseDate <= new Date(endDate);
    });
  };

  const filteredExpenses = getFilteredExpenses();

  // Monthly Spending Trends Data
  const getMonthlyTrendsData = () => {
    const monthlyData = {};
    
    filteredExpenses.forEach(expense => {
      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + expense.amount;
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    const labels = sortedMonths.map(key => {
      const [year, month] = key.split('-');
      return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    });

    return {
      labels,
      datasets: [
        {
          label: 'Spending',
          data: sortedMonths.map(key => monthlyData[key]),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          fill: true,
          borderWidth: 3,
          pointBackgroundColor: '#EF4444',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5
        }
      ]
    };
  };

  // Category Breakdown Data
  const getCategoryData = () => {
    const categoryTotals = {};
    
    filteredExpenses.forEach(expense => {
      const category = expense.category || 'other';
      categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
    });

    const colors = [
      '#991B1B', // dark red
      '#DC2626', // red
      '#EF4444', // lighter red
      '#FCA5A5', // light red
      '#FEE2E2', // very light red
    ];

    return {
      labels: Object.keys(categoryTotals).map(cat => cat.charAt(0).toUpperCase() + cat.slice(1)),
      datasets: [
        {
          data: Object.values(categoryTotals),
          backgroundColor: colors,
          borderColor: '#fff',
          borderWidth: 2
        }
      ]
    };
  };

  // Comparison of Spending Data (by category)
  const getComparisonData = () => {
    const categoryTotals = {};
    
    filteredExpenses.forEach(expense => {
      const category = expense.category || 'other';
      categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
    });

    const sortedCategories = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    return {
      labels: sortedCategories.map(([cat]) => cat.charAt(0).toUpperCase() + cat.slice(1)),
      datasets: [
        {
          label: 'Amount Spent',
          data: sortedCategories.map(([, amount]) => amount),
          backgroundColor: '#EF4444',
          borderRadius: 8
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#F3F4F6'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          font: {
            size: 12
          }
        }
      }
    }
  };

  return (
    <div className="reports">
      <div className="reports-header">
        <div className="header-icon">📊</div>
        <h2>ExpenseTrack Pro</h2>
        <h3>Reports</h3>
      </div>

      <div className="date-filter card">
        <h4>Filter by Date Range</h4>
        <div className="date-inputs">
          <input
            type="date"
            placeholder="Start Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            placeholder="End Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="chart-card card">
        <h4>Monthly Spending Trends</h4>
        <div className="chart-container">
          <Line data={getMonthlyTrendsData()} options={chartOptions} />
        </div>
      </div>

      <div className="chart-card card">
        <h4>Category Breakdown</h4>
        <div className="chart-container pie-chart">
          <Pie data={getCategoryData()} options={pieOptions} />
        </div>
      </div>

      <div className="chart-card card">
        <h4>Comparison of Spending</h4>
        <div className="chart-container">
          <Bar data={getComparisonData()} options={chartOptions} />
        </div>
      </div>

      <div className="stats-summary card">
        <div className="stat-item">
          <div className="stat-value">${filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)}</div>
          <div className="stat-label">Total Spent</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{filteredExpenses.length}</div>
          <div className="stat-label">Transactions</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">
            ${filteredExpenses.length > 0 
              ? (filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0) / filteredExpenses.length).toFixed(2)
              : '0.00'}
          </div>
          <div className="stat-label">Average</div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
