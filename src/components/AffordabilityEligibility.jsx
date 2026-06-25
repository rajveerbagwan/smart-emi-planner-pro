import React, { useState } from 'react';
import { checkAffordability, estimateEligibility, formatCurrency } from '../utils/calculations';
import { useApp } from '../context/AppContext';

export default function AffordabilityEligibility({ tab }) {
  const { currency } = useApp();
  const fmt = n => formatCurrency(n, currency);

  // Affordability State
  const [afford, setAfford] = useState({ salary: '', existingEMI: '', expenses: '', loanAmount: '', rate: '10', tenure: '5' });
  const [affordResult, setAffordResult] = useState(null);

  // Eligibility State
  const [eligForm, setEligForm] = useState({ salary: '', age: '', existingLoans: '', employmentType: 'salaried' });
  const [eligResult, setEligResult] = useState(null);

  const handleAffordability = () => {
    if (!afford.salary || !afford.loanAmount) { alert('Fill required fields'); return; }
    const res = checkAffordability(
      parseFloat(afford.salary), parseFloat(afford.existingEMI || 0), parseFloat(afford.expenses || 0),
      parseFloat(afford.loanAmount), parseFloat(afford.rate), parseFloat(afford.tenure)
    );
    setAffordResult(res);
  };

  const handleEligibility = () => {
    if (!eligForm.salary || !eligForm.age) { alert('Fill required fields'); return; }
    const res = estimateEligibility(
      parseFloat(eligForm.salary), parseInt(eligForm.age),
      parseFloat(eligForm.existingLoans || 0), eligForm.employmentType
    );
    setEligResult(res);
  };

  const riskColors = { safe: '#43e97b', moderate: '#f7971e', risky: '#f5515f' };
  const riskIcons = { safe: '✅', moderate: '⚠️', risky: '🚨' };
  const riskBadgeClass = { safe: 'badge-safe', moderate: 'badge-moderate', risky: 'badge-risky' };

  if (tab === 'affordability') return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>💰 Affordability Checker</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Find out if you can comfortably repay this loan</p>
      </div>

      <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { key: 'salary', label: 'Monthly Salary *', placeholder: '80000', icon: '💼' },
            { key: 'existingEMI', label: 'Existing EMIs', placeholder: '0', icon: '📋' },
            { key: 'expenses', label: 'Monthly Expenses', placeholder: '30000', icon: '🛒' },
            { key: 'loanAmount', label: 'Desired Loan Amount *', placeholder: '1000000', icon: '🏦' },
            { key: 'rate', label: 'Interest Rate (%)', placeholder: '10', icon: '📈' },
            { key: 'tenure', label: 'Tenure (Years)', placeholder: '5', icon: '📅' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
                {f.icon} {f.label}
              </label>
              <input
                type="number"
                className="input-field"
                placeholder={f.placeholder}
                value={afford[f.key]}
                onChange={e => setAfford(p => ({ ...p, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button onClick={handleAffordability} className="btn-primary" style={{ padding: '12px 36px' }} id="affordability-btn">
            💰 Check Affordability
          </button>
        </div>
      </div>

      {affordResult && (
        <div className="fade-in">
          <div className="glass-card" style={{ padding: 28 }}>
            {/* Risk Badge */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>{riskIcons[affordResult.riskLevel]}</div>
              <div className={`badge ${riskBadgeClass[affordResult.riskLevel]}`} style={{ fontSize: 16, padding: '8px 24px' }}>
                {affordResult.riskLevel.toUpperCase()} RISK
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 10 }}>
                {affordResult.riskLevel === 'safe' && 'Great! You can comfortably manage this loan.'}
                {affordResult.riskLevel === 'moderate' && 'Manageable, but consider reducing expenses.'}
                {affordResult.riskLevel === 'risky' && 'High risk! This loan may strain your finances.'}
              </p>
            </div>

            {/* Risk Meter */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Debt-to-Income Ratio</span>
                <span style={{ fontWeight: 700, color: riskColors[affordResult.riskLevel] }}>
                  {(affordResult.ratio * 100).toFixed(1)}%
                </span>
              </div>
              <div className="progress-bar" style={{ height: 12 }}>
                <div className="progress-fill" style={{
                  width: `${Math.min(affordResult.ratio * 100, 100)}%`,
                  background: riskColors[affordResult.riskLevel]
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>Safe (&lt;40%)</span>
                <span>Moderate (40-60%)</span>
                <span>Risky (&gt;60%)</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
              {[
                { label: 'Requested EMI', value: fmt(affordResult.emi), color: riskColors[affordResult.riskLevel] },
                { label: 'EMI Capacity', value: fmt(affordResult.emiCapacity), color: '#43e97b' },
                { label: 'Recommended Amount', value: fmt(affordResult.recommendedAmount), color: '#4facfe' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ background: 'var(--bg-secondary)', padding: 16, borderRadius: 12, borderLeft: `3px solid ${color}` }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontWeight: 700, color, fontSize: 18 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Eligibility Tab
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>✅ Loan Eligibility Estimator</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Estimate how much loan you may be eligible for</p>
      </div>

      <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
              💼 Monthly Salary *
            </label>
            <input type="number" className="input-field" placeholder="80000"
              value={eligForm.salary} onChange={e => setEligForm(p => ({ ...p, salary: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
              🎂 Age *
            </label>
            <input type="number" className="input-field" placeholder="30"
              value={eligForm.age} onChange={e => setEligForm(p => ({ ...p, age: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
              📋 Existing EMIs (Monthly)
            </label>
            <input type="number" className="input-field" placeholder="0"
              value={eligForm.existingLoans} onChange={e => setEligForm(p => ({ ...p, existingLoans: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
              🏢 Employment Type
            </label>
            <select className="input-field"
              value={eligForm.employmentType} onChange={e => setEligForm(p => ({ ...p, employmentType: e.target.value }))}>
              <option value="salaried">Salaried</option>
              <option value="self-employed">Self-Employed</option>
              <option value="business">Business Owner</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button onClick={handleEligibility} className="btn-primary" style={{ padding: '12px 36px' }} id="eligibility-btn">
            ✅ Check Eligibility
          </button>
        </div>
      </div>

      {eligResult && (
        <div className="fade-in">
          <div className="glass-card" style={{
            padding: 32, textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(79,172,254,0.15), rgba(0,242,254,0.05))',
            border: '1px solid rgba(79,172,254,0.3)'
          }}>
            <div style={{ fontSize: 14, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8 }}>
              Estimated Eligible Amount
            </div>
            <div style={{ fontSize: 52, fontWeight: 900, marginBottom: 16 }} className="gradient-text">
              {fmt(eligResult.eligibleAmount)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
              <div style={{ background: 'var(--bg-card)', padding: '14px 24px', borderRadius: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Min Recommended EMI</div>
                <div style={{ fontWeight: 700, color: '#43e97b', fontSize: 20 }}>{fmt(eligResult.minEMI)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>20 year tenure</div>
              </div>
              <div style={{ background: 'var(--bg-card)', padding: '14px 24px', borderRadius: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Max Recommended EMI</div>
                <div style={{ fontWeight: 700, color: '#f7971e', fontSize: 20 }}>{fmt(eligResult.maxEMI)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>10 year tenure</div>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 16 }}>
              * Estimate only. Actual eligibility depends on your credit score, bank policies, and other factors.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
