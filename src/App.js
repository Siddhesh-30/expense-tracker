import React, { useState, useEffect } from 'react';
import { PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, Edit2, Download, Search, DollarSign, Moon, Sun } from 'lucide-react';

const App = () => {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [budget, setBudget] = useState(50000);
  const [darkMode, setDarkMode] = useState(false);

  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'];
  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    const savedBudget = localStorage.getItem('budget');
    const savedDarkMode = localStorage.getItem('darkMode');
    
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedBudget) setBudget(Number(savedBudget));
    if (savedDarkMode) setDarkMode(savedDarkMode === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('budget', budget);
  }, [budget]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.style.backgroundColor = darkMode ? '#1a1a2e' : '#f5f7fa';
    document.body.style.color = darkMode ? '#eee' : '#333';
  }, [darkMode]);

  const handleAddExpense = () => {
    if (!formData.amount || !formData.description) {
      alert('Please fill all fields');
      return;
    }

    if (isEditing) {
      setExpenses(expenses.map(exp => 
        exp.id === formData.id ? { ...formData, amount: Number(formData.amount) } : exp
      ));
      setIsEditing(false);
    } else {
      setExpenses([...expenses, { 
        ...formData, 
        id: Date.now(), 
        amount: Number(formData.amount) 
      }]);
    }

    setFormData({
      id: null,
      amount: '',
      category: 'Food',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleEdit = (expense) => {
    setFormData(expense);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this expense?')) {
      setExpenses(expenses.filter(exp => exp.id !== id));
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Category', 'Description', 'Amount'];
    const csv = [
      headers.join(','),
      ...expenses.map(exp => 
        `${exp.date},${exp.category},"${exp.description}",${exp.amount}`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exp.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || exp.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remainingBudget = budget - totalExpense;
  const budgetPercentage = (totalExpense / budget) * 100;

  const categoryData = categories.map(cat => ({
    name: cat,
    value: expenses.filter(exp => exp.category === cat)
                   .reduce((sum, exp) => sum + exp.amount, 0)
  })).filter(item => item.value > 0);

  const monthlyData = expenses.reduce((acc, exp) => {
    const month = exp.date.substring(0, 7);
    acc[month] = (acc[month] || 0) + exp.amount;
    return acc;
  }, {});

  const trendData = Object.keys(monthlyData).sort().map(month => ({
    month: month,
    amount: monthlyData[month]
  }));

  const containerStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  };

  const cardStyle = {
    backgroundColor: darkMode ? '#16213e' : 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '20px',
    boxShadow: darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.1)'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: darkMode ? '1px solid #444' : '1px solid #ddd',
    fontSize: '14px',
    backgroundColor: darkMode ? '#0f3460' : 'white',
    color: darkMode ? '#eee' : '#333',
    marginBottom: '12px'
  };

  const buttonStyle = {
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s'
  };

  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <DollarSign size={36} color="#4ECDC4" />
          Expense Tracker
        </h1>
        <button 
          onClick={() => setDarkMode(!darkMode)}
          style={{ ...buttonStyle, backgroundColor: darkMode ? '#FFA07A' : '#333', color: 'white' }}
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          {darkMode ? 'Light' : 'Dark'}
        </button>
      </div>

      <div style={cardStyle}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '8px' }}>Total Budget</p>
            <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#4ECDC4' }}>₹{budget.toLocaleString()}</p>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              style={{ ...inputStyle, marginTop: '8px' }}
              placeholder="Set budget"
            />
          </div>
          <div>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '8px' }}>Total Expenses</p>
            <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF6B6B' }}>₹{totalExpense.toLocaleString()}</p>
            <div style={{ 
              height: '8px', 
              backgroundColor: darkMode ? '#0f3460' : '#f0f0f0', 
              borderRadius: '4px', 
              marginTop: '12px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${Math.min(budgetPercentage, 100)}%`,
                backgroundColor: budgetPercentage > 90 ? '#FF6B6B' : budgetPercentage > 70 ? '#FFA07A' : '#4ECDC4',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
          <div>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '8px' }}>Remaining</p>
            <p style={{ 
              fontSize: '28px', 
              fontWeight: 'bold', 
              color: remainingBudget < 0 ? '#FF6B6B' : '#45B7D1' 
            }}>
              ₹{remainingBudget.toLocaleString()}
            </p>
            {budgetPercentage > 90 && (
              <p style={{ color: '#FF6B6B', fontSize: '12px', marginTop: '8px' }}>⚠️ Budget limit exceeded!</p>
            )}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <h2 style={{ fontSize: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={24} />
          {isEditing ? 'Edit Expense' : 'Add New Expense'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <input
            type="number"
            placeholder="Amount"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            style={inputStyle}
          />
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            style={inputStyle}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            style={inputStyle}
          />
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
          <button 
            onClick={handleAddExpense}
            style={{ ...buttonStyle, backgroundColor: '#4ECDC4', color: 'white' }}
          >
            {isEditing ? 'Update' : 'Add'} Expense
          </button>
          {isEditing && (
            <button
              onClick={() => {
                setIsEditing(false);
                setFormData({
                  id: null,
                  amount: '',
                  category: 'Food',
                  description: '',
                  date: new Date().toISOString().split('T')[0]
                });
              }}
              style={{ ...buttonStyle, backgroundColor: '#888', color: 'white' }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {expenses.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div style={cardStyle}>
            <h3 style={{ marginBottom: '20px' }}>Category-wise Spending</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginBottom: '20px' }}>Monthly Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#333' : '#eee'} />
                <XAxis dataKey="month" stroke={darkMode ? '#888' : '#666'} />
                <YAxis stroke={darkMode ? '#888' : '#666'} />
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Line type="monotone" dataKey="amount" stroke="#4ECDC4" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '20px' }}>Expense History ({filteredExpenses.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ ...inputStyle, paddingLeft: '40px', marginBottom: 0, width: '200px' }}
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{ ...inputStyle, marginBottom: 0, width: '150px' }}
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {expenses.length > 0 && (
              <button 
                onClick={handleExportCSV} 
                style={{ ...buttonStyle, backgroundColor: '#45B7D1', color: 'white' }}
              >
                <Download size={18} />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888', padding: '40px' }}>
            {expenses.length === 0 ? 'No expenses yet. Add your first expense!' : 'No expenses match your search.'}
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: darkMode ? '2px solid #333' : '2px solid #eee' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map((expense) => (
                  <tr key={expense.id} style={{ borderBottom: darkMode ? '1px solid #222' : '1px solid #f0f0f0' }}>
                    <td style={{ padding: '12px' }}>{expense.date}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        backgroundColor: COLORS[categories.indexOf(expense.category)],
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {expense.category}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{expense.description}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                      ₹{expense.amount.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleEdit(expense)}
                        style={{ ...buttonStyle, backgroundColor: '#45B7D1', color: 'white', padding: '8px 12px', marginRight: '8px' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        style={{ ...buttonStyle, backgroundColor: '#FF6B6B', color: 'white', padding: '8px 12px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;