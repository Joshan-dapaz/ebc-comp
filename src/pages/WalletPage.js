import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useSettings } from '../context/SettingsContext';
import './WalletPage.css';

function WalletPage({ logout }) {
  const navigate = useNavigate();
  const { t } = useSettings();
  
  // --- 1. STATE (INITIALIZED TO ZERO/EMPTY) ---
  const [user, setUser] = useState({ 
    username: '', 
    wallet_balance: 0, 
    phone_number: '' 
  });
  
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]); // Start empty
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    savingsRate: 0,
    monthlyGoal: 0
  });

  const [activeModal, setActiveModal] = useState(null); 
  const [selectedTab, setSelectedTab] = useState('overview');

  // Form States
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [budgetName, setBudgetName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🎯');
  const [selectedColor, setSelectedColor] = useState('#3b82f6');

  // --- 2. FETCH REAL DATA ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const uRes = await api.get('user-info/');
        setUser(uRes.data);
        
        const gRes = await api.get('goals/');
        setBudgets(gRes.data);
        
        // IF you have a transactions endpoint, fetch it here. 
        // For now, we default to empty [] if not provided by backend logic yet.
        // const tRes = await api.get('transactions/'); 
        // setTransactions(tRes.data); 
      } catch (err) {
        if (err.response?.status === 401) logout();
      }
    };
    loadData();
  }, [logout]);

  // --- 3. CALCULATE STATS DYNAMICALLY ---
  useEffect(() => {
    let income = 0;
    let expense = 0;
    let goalsTotal = 0;

    transactions.forEach(t => {
      const amt = parseFloat(t.amount);
      if (t.type === 'deposit') income += amt;
      else if (t.type === 'withdraw' || t.type === 'send') expense += amt;
    });

    budgets.forEach(b => {
      goalsTotal += parseFloat(b.target_amount || b.target || 0);
    });

    const savings = income > 0 ? ((income - expense) / income) * 100 : 0;

    setStats({
      totalIncome: income,
      totalExpenses: expense,
      savingsRate: savings.toFixed(1),
      monthlyGoal: goalsTotal
    });
  }, [transactions, budgets]);

  // --- HANDLERS ---
  const handleTransaction = async (e) => {
    e.preventDefault();
    try {
      const val = parseFloat(amount);
      const res = await api.post('wallet/action/', {
        action: activeModal,
        amount: val,
        recipient: recipient
      });
      
      // Update Balance
      setUser(prev => ({ ...prev, wallet_balance: res.data.new_balance }));
      
      // Add 'Fake' Transaction record to list (since backend doesn't return history yet)
      // In a real app, you would re-fetch the transaction list from API here.
      const newTx = {
        id: Date.now(),
        type: activeModal,
        amount: val,
        date: new Date().toISOString(),
        desc: activeModal === 'send' ? `Sent to ${recipient}` : `${activeModal}`,
        status: 'completed'
      };
      setTransactions([newTx, ...transactions]);

      alert(res.data.message || "Success!");
      closeModal();
    } catch (err) { 
      alert(err.response?.data?.error || "Transaction Failed"); 
    }
  };

  const handleAddBudget = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('goals/', {
        name: budgetName,
        target_amount: parseFloat(amount),
        current_amount: 0,
        icon: selectedIcon,
        color: selectedColor
      });
      setBudgets([...budgets, res.data]);
      closeModal();
    } catch (err) { alert("Failed to create goal"); }
  };

  const handleDeleteGoal = async (id) => {
    if (window.confirm("Delete this goal?")) {
      try {
        await api.delete(`goals/${id}/`);
        setBudgets(budgets.filter(b => b.id !== id));
      } catch (err) { alert("Failed to delete goal"); }
    }
  };

  // Local Delete for Transactions (Visual Only)
  const handleDeleteTransaction = (id) => {
    if(window.confirm("Clear this record?")) {
        setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const closeModal = () => { setActiveModal(null); setAmount(''); setRecipient(''); setBudgetName(''); };

  const getTransactionIcon = (type) => {
    switch(type) {
      case 'deposit': return '↓';
      case 'withdraw': return '↑';
      case 'send': return '→';
      default: return '•';
    }
  };

  const iconOptions = ['🎯', '💻', '🏠', '🚗', '✈️', '🎓', '🏥', '🪑', '💰', '🎮'];
  const colorOptions = ['#3b82f6', '#8b5cf6', '#ef4444', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="dashboard-container">
      
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-glow"></div>
          <h2>{t('appName')}</h2>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item" onClick={() => navigate('/dashboard')}>📊 {t('dashboard')}</button>
          <button className="nav-item active">💳 {t('wallet')}</button>
          <button className="nav-item" onClick={() => navigate('/settings')}>⚙️ {t('settings')}</button>
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={logout}>{t('signOut')}</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-text">
            <h1>{t('financialOverview')}</h1>
            <p>{t('manageFunds')}</p>
          </div>
        </header>

        {/* TABS */}
        <div className="tab-navigation">
          <button className={`tab-btn ${selectedTab === 'overview' ? 'active' : ''}`} onClick={() => setSelectedTab('overview')}>{t('overview')}</button>
          <button className={`tab-btn ${selectedTab === 'transactions' ? 'active' : ''}`} onClick={() => setSelectedTab('transactions')}>{t('transactions')}</button>
          <button className={`tab-btn ${selectedTab === 'goals' ? 'active' : ''}`} onClick={() => setSelectedTab('goals')}>{t('savingsGoals')}</button>
          <button className={`tab-btn ${selectedTab === 'analytics' ? 'active' : ''}`} onClick={() => setSelectedTab('analytics')}>{t('analytics')}</button>
        </div>

        {selectedTab === 'overview' && (
          <div className="content-grid">
            <div className="top-section">
              <div className="balance-card-wrapper">
                <div className="pro-card">
                  <div className="card-body">
                    <span className="label">{t('totalBalance')}</span>
                    <h1>Tzs {parseFloat(user.wallet_balance).toLocaleString()}</h1>
                  </div>
                  <div className="card-footer">
                    <span className="holder">{user.username.toUpperCase() || 'USER'}</span>
                  </div>
                </div>
                <div className="quick-actions">
                  <button className="quick-act-btn" onClick={() => setActiveModal('deposit')}><span>↓</span> {t('deposit')}</button>
                  <button className="quick-act-btn" onClick={() => setActiveModal('withdraw')}><span>↑</span> {t('withdraw')}</button>
                  <button className="quick-act-btn" onClick={() => setActiveModal('send')}><span>→</span> {t('transfer')}</button>
                </div>
              </div>

              {/* STATS */}
              <div className="stats-grid">
                <div className="stat-card income">
                  <div className="stat-icon">📈</div>
                  <div className="stat-info">
                    <div className="stat-label">{t('totalIncome')}</div>
                    <div className="stat-value">{stats.totalIncome.toLocaleString()}</div>
                  </div>
                </div>
                <div className="stat-card expense">
                  <div className="stat-icon">📉</div>
                  <div className="stat-info">
                    <div className="stat-label">{t('totalExpenses')}</div>
                    <div className="stat-value">{stats.totalExpenses.toLocaleString()}</div>
                  </div>
                </div>
                <div className="stat-card savings">
                  <div className="stat-icon">💰</div>
                  <div className="stat-info">
                    <div className="stat-label">{t('savingsRate')}</div>
                    <div className="stat-value">{stats.savingsRate}%</div>
                  </div>
                </div>
                <div className="stat-card goal">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-info">
                    <div className="stat-label">{t('monthlyGoal')}</div>
                    <div className="stat-value">{stats.monthlyGoal.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bottom-section">
              <div className="recent-activity-panel">
                <div className="panel-header"><h3>{t('recentActivity')}</h3><button className="view-all-btn" onClick={() => setSelectedTab('transactions')}>{t('viewAll')} →</button></div>
                <div className="activity-list">
                  {transactions.length === 0 ? <p className="no-data">No transactions yet.</p> : transactions.slice(0, 5).map(t => (
                    <div className="activity-item" key={t.id}>
                      <div className="activity-icon">{getTransactionIcon(t.type)}</div>
                      <div className="activity-details">
                        <div className="activity-desc">{t.desc}</div>
                        <div className="activity-date">{new Date(t.date).toLocaleDateString()}</div>
                      </div>
                      <div className={`activity-amount ${t.type === 'deposit' ? 'positive' : 'negative'}`}>
                        {t.type === 'deposit' ? '+' : '-'}{t.amount.toLocaleString()}
                      </div>
                      <button className="delete-btn-small" onClick={(e) => { e.stopPropagation(); handleDeleteTransaction(t.id); }}>×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="goals-preview-panel">
                <div className="panel-header"><h3>{t('savingsGoals')}</h3><button className="add-goal-btn" onClick={() => setActiveModal('budget')}>+ {t('addBtn')}</button></div>
                <div className="goals-preview-list">
                  {budgets.length === 0 ? <p className="no-data">{t('noGoals')}</p> : budgets.slice(0, 3).map(b => (
                    <div className="goal-preview-item" key={b.id}>
                        <div className="goal-preview-icon" style={{ background: b.color || '#3b82f6' }}>{b.icon || '🎯'}</div>
                        <div className="goal-preview-info">
                          <div className="goal-preview-name">{b.name}</div>
                          <div className="goal-preview-amount">Target: {b.target_amount || b.target}</div>
                        </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {selectedTab === 'transactions' && (
          <div className="transactions-view">
            <h2>{t('transactions')}</h2>
            <div className="transactions-table">
              {transactions.length === 0 ? <p className="no-data">No transactions found.</p> : transactions.map(t => (
                <div className="transaction-row" key={t.id}>
                  <div className="trans-icon-wrapper">{getTransactionIcon(t.type)}</div>
                  <div className="trans-details">
                    <div className="trans-desc">{t.desc}</div>
                    <div className="trans-date">{new Date(t.date).toLocaleDateString()}</div>
                  </div>
                  <div className="trans-type"><span className={`type-badge ${t.type}`}>{t.type}</span></div>
                  <div className={`trans-amount ${t.type === 'deposit' ? 'positive' : 'negative'}`}>{t.amount.toLocaleString()}</div>
                  <button className="trans-delete-btn" onClick={() => handleDeleteTransaction(t.id)}>🗑️</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GOALS TAB */}
        {selectedTab === 'goals' && (
          <div className="goals-view">
            <div className="goals-header"><h2>{t('savingsGoals')}</h2><button className="add-goal-main-btn" onClick={() => setActiveModal('budget')}>+ {t('newGoal')}</button></div>
            <div className="goals-grid">
              {budgets.length === 0 ? <p className="no-data">{t('noGoals')}</p> : budgets.map(b => (
                <div className="goal-card" key={b.id}>
                  <button className="goal-delete-btn" onClick={() => handleDeleteGoal(b.id)}>✕</button>
                  <div className="goal-card-icon" style={{ background: b.color || '#3b82f6' }}>{b.icon || '🎯'}</div>
                  <h3 className="goal-card-name">{b.name}</h3>
                  <div className="goal-card-amounts">Target: {parseFloat(b.target_amount).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {selectedTab === 'analytics' && (
          <div className="analytics-view">
            <div className="analytics-header"><h2>{t('analytics')}</h2></div>
            <div className="analytics-grid">
              <div className="analytics-card spending">
                <h3>{t('spendingOverview')}</h3>
                <div className="chart-placeholder" style={{display:'flex', justifyContent:'center', alignItems:'center', height:'200px'}}>
                   {stats.totalExpenses > 0 ? <div className="pie-chart"></div> : <p className="no-data">No data yet</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL */}
      {activeModal && (
        <div className="popup-overlay" onClick={closeModal}>
          <div className="popup-card" onClick={e => e.stopPropagation()}>
            <div className="popup-header">
              <h3>{activeModal === 'budget' ? t('newGoal') : activeModal}</h3>
              <button className="popup-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={activeModal === 'budget' ? handleAddBudget : handleTransaction}>
              {activeModal === 'budget' ? (
                <>
                  <label>{t('goalName')}</label><input type="text" className="popup-input" value={budgetName} onChange={e => setBudgetName(e.target.value)} required />
                  <label>{t('targetAmount')}</label><input type="number" className="popup-input" value={amount} onChange={e => setAmount(e.target.value)} required />
                </>
              ) : (
                <>
                  <div className="source-card">
                    <div className="source-label">MOBILE MONEY</div>
                    <div className="source-details">
                       <span className="source-name">Tigo / M-Pesa</span>
                       {/* Show real phone or placeholder if empty */}
                       <span className="source-number">{user.phone_number || "No Phone Linked"}</span>
                    </div>
                  </div>
                  <label>{t('targetAmount')}</label><input type="number" className="popup-input" value={amount} onChange={e => setAmount(e.target.value)} required />
                  {activeModal === 'send' && (
                    <><label>Recipient</label><input type="text" className="popup-input" value={recipient} onChange={e => setRecipient(e.target.value)} required /></>
                  )}
                </>
              )}
              <div className="popup-footer"><button type="submit" className="popup-btn">Confirm</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WalletPage;