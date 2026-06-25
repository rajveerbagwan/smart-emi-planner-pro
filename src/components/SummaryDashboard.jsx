import React from 'react';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { useApp } from '../context/AppContext';

const StatCard = ({ label, value, sub, icon, gradient, large }) => (
  <div className="stat-card" style={{
    background: gradient || 'var(--bg-card)',
    border: gradient ? 'none' : '1px solid var(--border-color)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.7, marginBottom: 6 }}>
          {label}
        </div>
        <div style={{ fontSize: large ? 28 : 22, fontWeight: 800, lineHeight: 1 }}>
          {value}
        </div>
        {sub && <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>{sub}</div>}
      </div>
      <div style={{ fontSize: 28, opacity: 0.8 }}>{icon}</div>
    </div>
  </div>
);

export default function SummaryDashboard({ result }) {
  const { currency, saveToHistory } = useApp();
  const [copied, setCopied] = React.useState(false);

  const fmt = (n) => formatCurrency(n, currency);
  const interestPercent = ((result.totalInterest / result.totalPayment) * 100).toFixed(1);

  const handleSave = () => {
    saveToHistory(result);
    alert('Calculation saved to history!');
  };

  const handleShare = () => {
    const text = `📊 Loan Summary\n━━━━━━━━━━━━━━\n` +
      `Monthly EMI: ${fmt(result.emi)}\n` +
      `Total Interest: ${fmt(result.totalInterest)}\n` +
      `Total Repayment: ${fmt(result.totalPayment)}\n` +
      `Processing Fee: ${fmt(result.processingFeeAmount)}\n` +
      `Total Cost: ${fmt(result.effectiveCost)}\n` +
      `━━━━━━━━━━━━━━\n` +
      `Built with Smart EMI Planner Pro`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  const tenureYears = Math.floor(result.form?.tenureMonths / 12);
  const tenureMonths = result.form?.tenureMonths % 12;
  const tenureStr = tenureYears > 0 ? `${tenureYears}y ${tenureMonths > 0 ? tenureMonths + 'm' : ''}` : `${result.form?.tenureMonths}m`;

  return (
    <div className="fade-in">
      {/* Hero EMI Card */}
      <div className="glass-card" style={{
        padding: 28, marginBottom: 20,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(255,101,132,0.1))',
        border: '1px solid rgba(108,99,255,0.3)',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 2 }}>Monthly EMI</div>
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: -2, marginBottom: 8 }} className="gradient-text">
          {fmt(result.emi)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            📅 Duration: <strong>{tenureStr}</strong>
          </span>
          <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            💸 Interest: <strong>{interestPercent}% of total</strong>
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        <StatCard label="Total Interest" value={fmt(result.totalInterest)} icon="📈" gradient="linear-gradient(135deg, rgba(245,81,95,0.2), rgba(159,4,27,0.1))" />
        <StatCard label="Total Repayment" value={fmt(result.totalPayment)} icon="💰" gradient="linear-gradient(135deg, rgba(79,172,254,0.2), rgba(0,242,254,0.1))" />
        <StatCard label="Principal Amount" value={fmt(result.principal)} icon="🏦" gradient="linear-gradient(135deg, rgba(67,233,123,0.2), rgba(56,249,215,0.1))" />
        <StatCard label="Processing Fee" value={fmt(result.processingFeeAmount)} icon="🏷️" gradient="linear-gradient(135deg, rgba(247,151,30,0.2), rgba(255,210,0,0.1))" />
        <StatCard label="Effective Cost" value={fmt(result.effectiveCost)} icon="💲" gradient="linear-gradient(135deg, rgba(108,99,255,0.2), rgba(118,75,162,0.1))" />
      </div>

      {/* Progress Bar Breakdown */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ marginBottom: 12, fontSize: 14, fontWeight: 600 }}>Cost Breakdown</div>
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
            <span style={{ color: '#43e97b' }}>● Principal</span>
            <span>{((result.principal / result.effectiveCost) * 100).toFixed(1)}% — {fmt(result.principal)}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{
              width: `${(result.principal / result.effectiveCost) * 100}%`,
              background: 'linear-gradient(90deg, #43e97b, #38f9d7)'
            }} />
          </div>
        </div>
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
            <span style={{ color: '#f5515f' }}>● Interest</span>
            <span>{((result.totalInterest / result.effectiveCost) * 100).toFixed(1)}% — {fmt(result.totalInterest)}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{
              width: `${(result.totalInterest / result.effectiveCost) * 100}%`,
              background: 'linear-gradient(90deg, #f5515f, #9f041b)'
            }} />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
            <span style={{ color: '#f7971e' }}>● Fees</span>
            <span>{((result.processingFeeAmount / result.effectiveCost) * 100).toFixed(1)}% — {fmt(result.processingFeeAmount)}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{
              width: `${(result.processingFeeAmount / result.effectiveCost) * 100}%`,
              background: 'linear-gradient(90deg, #f7971e, #ffd200)'
            }} />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button onClick={handleSave} className="btn-secondary" style={{ flex: 1 }} id="save-calc-btn">
          💾 Save Calculation
        </button>
        <button onClick={handleShare} className="btn-secondary" style={{ flex: 1 }} id="share-report-btn">
          {copied ? '✅ Copied!' : '📤 Share Report'}
        </button>
      </div>
    </div>
  );
}
