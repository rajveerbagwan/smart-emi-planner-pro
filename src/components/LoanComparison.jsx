import React, { useState } from 'react';
import { calculateLoanSummary, formatCurrency } from '../utils/calculations';
import { useApp } from '../context/AppContext';

const defaultLoan = { amount: '', rate: '', tenure: '' };

export default function LoanComparison() {
  const { currency } = useApp();
  const [loanA, setLoanA] = useState({ ...defaultLoan });
  const [loanB, setLoanB] = useState({ ...defaultLoan });
  const [results, setResults] = useState(null);

  const fmt = n => formatCurrency(n, currency);

  const handleCompare = () => {
    if (!loanA.amount || !loanA.rate || !loanA.tenure ||
        !loanB.amount || !loanB.rate || !loanB.tenure) {
      alert('Please fill all fields for both loans');
      return;
    }
    const resA = calculateLoanSummary(parseFloat(loanA.amount), parseFloat(loanA.rate), parseInt(loanA.tenure) * 12);
    const resB = calculateLoanSummary(parseFloat(loanB.amount), parseFloat(loanB.rate), parseInt(loanB.tenure) * 12);
    setResults({ a: resA, b: resB });
  };

  const LoanInput = ({ label, loan, setLoan, color }) => (
    <div className="glass-card" style={{ padding: 24, borderTop: `3px solid ${color}` }}>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color }}>
        {label}
      </div>
      {[
        { field: 'amount', label: 'Loan Amount', placeholder: 'e.g. 500000', prefix: '₹' },
        { field: 'rate', label: 'Interest Rate (%)', placeholder: 'e.g. 9.5', suffix: '%' },
        { field: 'tenure', label: 'Tenure (Years)', placeholder: 'e.g. 10' },
      ].map(({ field, label, placeholder, prefix, suffix }) => (
        <div key={field} style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 4 }}>
            {label}
          </label>
          <div style={{ position: 'relative' }}>
            {prefix && <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color, fontWeight: 700 }}>{prefix}</span>}
            <input
              type="number"
              className="input-field"
              style={{ paddingLeft: prefix ? 28 : 14, paddingRight: suffix ? 34 : 14 }}
              placeholder={placeholder}
              value={loan[field]}
              onChange={e => setLoan(l => ({ ...l, [field]: e.target.value }))}
              min="0"
            />
            {suffix && <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>{suffix}</span>}
          </div>
        </div>
      ))}
    </div>
  );

  const Metric = ({ label, valA, valB, better }) => {
    const aBetter = better === 'lower' ? parseFloat(valA) < parseFloat(valB) : parseFloat(valA) > parseFloat(valB);
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{
          textAlign: 'right', fontWeight: 600,
          color: aBetter ? '#43e97b' : 'var(--text-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6
        }}>
          {aBetter && <span style={{ fontSize: 16 }}>🏆</span>}
          {valA}
        </div>
        <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600, minWidth: 100 }}>
          {label}
        </div>
        <div style={{
          fontWeight: 600,
          color: !aBetter ? '#43e97b' : 'var(--text-primary)',
          display: 'flex', alignItems: 'center', gap: 6
        }}>
          {valB}
          {!aBetter && <span style={{ fontSize: 16 }}>🏆</span>}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>⚖️ Loan Comparison</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Compare two loan scenarios side by side</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <LoanInput label="Loan A" loan={loanA} setLoan={setLoanA} color="#6c63ff" />
        <LoanInput label="Loan B" loan={loanB} setLoan={setLoanB} color="#ff6584" />
      </div>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <button onClick={handleCompare} className="btn-primary" style={{ padding: '14px 40px', fontSize: 16 }} id="compare-btn">
          ⚖️ Compare Loans
        </button>
      </div>

      {results && (
        <div className="glass-card fade-in" style={{ padding: 24 }}>
          <h3 style={{ textAlign: 'center', marginBottom: 20, fontSize: 17, fontWeight: 700 }}>Comparison Results</h3>
          
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, marginBottom: 8 }}>
            <div style={{ textAlign: 'right', fontWeight: 800, fontSize: 18, color: '#6c63ff' }}>Loan A</div>
            <div style={{ minWidth: 100 }} />
            <div style={{ fontWeight: 800, fontSize: 18, color: '#ff6584' }}>Loan B</div>
          </div>

          <Metric label="Monthly EMI" valA={fmt(results.a.emi)} valB={fmt(results.b.emi)} better="lower" />
          <Metric label="Total Interest" valA={fmt(results.a.totalInterest)} valB={fmt(results.b.totalInterest)} better="lower" />
          <Metric label="Total Payment" valA={fmt(results.a.totalPayment)} valB={fmt(results.b.totalPayment)} better="lower" />

          {/* Savings Analysis */}
          <div style={{ marginTop: 24, padding: 20, borderRadius: 12, background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)' }}>
            <div style={{ fontWeight: 700, marginBottom: 12, color: '#43e97b' }}>💡 Savings Analysis</div>
            {(() => {
              const emiDiff = Math.abs(results.a.emi - results.b.emi);
              const intDiff = Math.abs(results.a.totalInterest - results.b.totalInterest);
              const better = results.a.totalInterest < results.b.totalInterest ? 'A' : 'B';
              return (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    { label: 'EMI Difference', value: fmt(emiDiff) },
                    { label: 'Interest Savings', value: fmt(intDiff) },
                    { label: 'Better Option', value: `Loan ${better}` },
                    { label: 'Total Savings', value: fmt(Math.abs(results.a.totalPayment - results.b.totalPayment)) },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: 'var(--bg-card)', padding: 12, borderRadius: 10 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                      <div style={{ fontWeight: 700, color: '#43e97b' }}>{value}</div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
