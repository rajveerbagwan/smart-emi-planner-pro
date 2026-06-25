import React, { useState } from 'react';
import { calculateLoanSummary, formatCurrency } from '../utils/calculations';
import { useApp } from '../context/AppContext';

export default function PrepaymentAnalysis() {
  const { currency } = useApp();
  const [form, setForm] = useState({ amount: '', rate: '', tenure: '', extraPayment: '' });
  const [result, setResult] = useState(null);

  const fmt = n => formatCurrency(n, currency);

  const handleCalc = () => {
    if (!form.amount || !form.rate || !form.tenure) { alert('Please fill all fields'); return; }
    const base = calculateLoanSummary(parseFloat(form.amount), parseFloat(form.rate), parseInt(form.tenure) * 12, 0, 0);
    const withPrepay = calculateLoanSummary(parseFloat(form.amount), parseFloat(form.rate), parseInt(form.tenure) * 12, 0, parseFloat(form.extraPayment || 0));
    setResult({ base, withPrepay });
  };

  const fields = [
    { key: 'amount', label: 'Loan Amount', placeholder: '1000000', prefix: '₹' },
    { key: 'rate', label: 'Interest Rate (%)', placeholder: '8.5', suffix: '%' },
    { key: 'tenure', label: 'Tenure (Years)', placeholder: '20' },
    { key: 'extraPayment', label: 'Extra Monthly Payment', placeholder: '5000', prefix: '+₹' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>⚡ Prepayment Analysis</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>See how extra payments accelerate your loan closure</p>
      </div>

      <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {fields.map(f => (
            <div key={f.key}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>
                {f.label}
              </label>
              <div style={{ position: 'relative' }}>
                {f.prefix && <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-primary)', fontWeight: 700, fontSize: 13 }}>{f.prefix}</span>}
                <input
                  type="number"
                  className="input-field"
                  style={{ paddingLeft: f.prefix ? 34 : 14, paddingRight: f.suffix ? 34 : 14 }}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
                {f.suffix && <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>{f.suffix}</span>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button onClick={handleCalc} className="btn-primary" style={{ padding: '12px 36px' }} id="prepay-calc-btn">
            ⚡ Analyze Prepayment
          </button>
        </div>
      </div>

      {result && (
        <div className="fade-in">
          {/* Comparison Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div className="glass-card" style={{ padding: 20, borderTop: '3px solid #f5515f' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#f5515f', marginBottom: 12 }}>Without Prepayment</div>
              {[
                { label: 'Monthly EMI', value: fmt(result.base.emi) },
                { label: 'Total Interest', value: fmt(result.base.totalInterest) },
                { label: 'Loan Duration', value: `${Math.floor(result.base.form?.tenureMonths / 12 || parseInt(form.tenure))} Years` },
              ].map(({ label, value }) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{value}</div>
                </div>
              ))}
            </div>

            <div className="glass-card" style={{ padding: 20, borderTop: '3px solid #43e97b' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#43e97b', marginBottom: 12 }}>With Prepayment ✨</div>
              {[
                { label: 'Monthly EMI', value: `${fmt(result.withPrepay.emi)} + ${fmt(parseFloat(form.extraPayment || 0))}` },
                { label: 'Total Interest', value: fmt(result.withPrepay.prepayInterest) },
                { label: 'New Duration', value: `${Math.floor(result.withPrepay.prepayMonths / 12)}y ${result.withPrepay.prepayMonths % 12}m` },
              ].map(({ label, value }) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: '#43e97b' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Savings Banner */}
          <div className="glass-card" style={{
            padding: 28, textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(67,233,123,0.15), rgba(56,249,215,0.1))',
            border: '1px solid rgba(67,233,123,0.3)'
          }}>
            <div style={{ fontSize: 13, color: '#43e97b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8 }}>
              🎉 Total Savings with Prepayment
            </div>
            <div style={{ fontSize: 48, fontWeight: 900, color: '#43e97b', marginBottom: 12 }}>
              {fmt(result.withPrepay.interestSaved)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Time Saved</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>
                  {Math.floor(result.withPrepay.timeSaved / 12)}y {result.withPrepay.timeSaved % 12}m
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Interest Saved</div>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#43e97b' }}>{fmt(result.withPrepay.interestSaved)}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Months Early</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{result.withPrepay.timeSaved} months</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
