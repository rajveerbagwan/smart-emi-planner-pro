import React from 'react';
import { Sun, Moon, TrendingUp, History, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
const CURRENCY_FLAGS = { INR: '🇮🇳', USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧' };
const CURRENCY_SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };

const TABS = [
  { id: 'calculator', label: 'Calculator', icon: '🧮' },
  { id: 'comparison', label: 'Compare', icon: '⚖️' },
  { id: 'prepayment', label: 'Prepayment', icon: '⚡' },
  { id: 'affordability', label: 'Affordability', icon: '💰' },
  { id: 'eligibility', label: 'Eligibility', icon: '✅' },
  { id: 'history', label: 'History', icon: '📋' },
];

export default function Navbar() {
  const { theme, toggleTheme, currency, setCurrency, activeTab, setActiveTab } = useApp();

  return (
    <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(20px)' }}>
      {/* Top Bar */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #6c63ff, #ff6584)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, boxShadow: '0 4px 15px rgba(108,99,255,0.4)'
            }}>💳</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
                <span className="gradient-text">Smart EMI</span>
                <span style={{ color: 'var(--text-primary)' }}> Planner</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -2 }}>Pro Edition</div>
            </div>
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Currency Selector */}
            <div style={{ display: 'flex', gap: 4 }}>
              {CURRENCIES.map(c => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  style={{
                    padding: '4px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                    background: currency === c ? 'var(--accent-primary)' : 'var(--bg-card)',
                    color: currency === c ? 'white' : 'var(--text-secondary)',
                  }}
                  title={c}
                >
                  {CURRENCY_SYMBOLS[c]}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              style={{
                width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-primary)', transition: 'all 0.3s',
              }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: 4, paddingBottom: 12, overflowX: 'auto' }} role="tablist">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
              id={`tab-${tab.id}`}
            >
              <span style={{ marginRight: 6 }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
