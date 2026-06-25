import React, { useState } from 'react';
import { calculateLoanSummary, formatCurrency, formatNumber } from '../utils/calculations';
import { useApp } from '../context/AppContext';

const LOAN_TYPES = [
  { value: 'home', label: 'Home Loan', icon: '🏠', rate: 8.5 },
  { value: 'car', label: 'Car Loan', icon: '🚗', rate: 9.5 },
  { value: 'education', label: 'Education Loan', icon: '🎓', rate: 10.5 },
  { value: 'personal', label: 'Personal Loan', icon: '👤', rate: 14.0 },
  { value: 'business', label: 'Business Loan', icon: '💼', rate: 12.0 },
];

const defaultForm = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
  tenureType: 'years',
  processingFee: '',
  extraPayment: '',
  loanType: 'home',
};

export default function LoanInputForm({ onCalculate }) {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const { currency } = useApp();

  const selectedLoanType = LOAN_TYPES.find(l => l.value === form.loanType);

  const validate = () => {
    const errs = {};
    if (!form.loanAmount || form.loanAmount <= 0) errs.loanAmount = 'Enter a valid loan amount';
    if (!form.interestRate || form.interestRate <= 0 || form.interestRate > 100) errs.interestRate = 'Rate must be 0-100%';
    if (!form.tenure || form.tenure <= 0) errs.tenure = 'Enter valid tenure';
    if (form.processingFee < 0) errs.processingFee = 'Cannot be negative';
    if (form.extraPayment < 0) errs.extraPayment = 'Cannot be negative';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const handleLoanTypeChange = (type) => {
    const lt = LOAN_TYPES.find(l => l.value === type);
    setForm(f => ({ ...f, loanType: type, interestRate: lt.rate }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const tenureMonths = form.tenureType === 'years' ? form.tenure * 12 : parseInt(form.tenure);
    const result = calculateLoanSummary(
      parseFloat(form.loanAmount),
      parseFloat(form.interestRate),
      tenureMonths,
      parseFloat(form.processingFee || 0),
      parseFloat(form.extraPayment || 0)
    );
    onCalculate({ ...result, form: { ...form, tenureMonths } });
  };

  const handleReset = () => {
    setForm(defaultForm);
    setErrors({});
  };

  const sliderMax = { home: 10000000, car: 2000000, education: 3000000, personal: 1000000, business: 5000000 };

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Loan Input Form">
      <div className="glass-card" style={{ padding: 28 }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Loan Details</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Fill in the details to calculate your EMI</p>
        </div>

        {/* Loan Type Selection */}
        <div style={{ marginBottom: 24 }}>
          <label className="section-label">Loan Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 8 }}>
            {LOAN_TYPES.map(lt => (
              <button
                key={lt.value}
                type="button"
                onClick={() => handleLoanTypeChange(lt.value)}
                style={{
                  padding: '12px 8px',
                  borderRadius: 12,
                  border: `2px solid ${form.loanType === lt.value ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  background: form.loanType === lt.value ? 'rgba(108,99,255,0.15)' : 'var(--bg-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                }}
                aria-pressed={form.loanType === lt.value}
              >
                <span style={{ fontSize: 22 }}>{lt.icon}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: form.loanType === lt.value ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                  {lt.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Loan Amount */}
        <div style={{ marginBottom: 20 }}>
          <label htmlFor="loanAmount" className="section-label">
            Loan Amount
          </label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--accent-primary)', fontWeight: 700, fontSize: 16
            }}>
              {currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '£'}
            </span>
            <input
              id="loanAmount"
              type="number"
              className="input-field"
              style={{ paddingLeft: 34 }}
              placeholder="e.g. 1000000"
              value={form.loanAmount}
              onChange={e => handleChange('loanAmount', e.target.value)}
              min="0"
              aria-describedby="loanAmount-error"
            />
          </div>
          {form.loanAmount && (
            <input
              type="range"
              className="range-slider"
              min="0"
              max={sliderMax[form.loanType]}
              step="10000"
              value={form.loanAmount || 0}
              onChange={e => handleChange('loanAmount', e.target.value)}
              style={{ marginTop: 8 }}
            />
          )}
          {errors.loanAmount && <p id="loanAmount-error" style={{ color: '#f5515f', fontSize: 12, marginTop: 4 }} role="alert">{errors.loanAmount}</p>}
          {form.loanAmount && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            ≈ {formatCurrency(form.loanAmount, currency)}
          </p>}
        </div>

        {/* Interest Rate */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <label htmlFor="interestRate" className="section-label" style={{ marginBottom: 0 }}>
              Interest Rate
            </label>
            <span style={{ fontSize: 13, color: 'var(--accent-primary)', fontWeight: 700 }}>
              {selectedLoanType?.rate}% (typical)
            </span>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              id="interestRate"
              type="number"
              className="input-field"
              style={{ paddingRight: 40 }}
              placeholder="e.g. 8.5"
              value={form.interestRate}
              onChange={e => handleChange('interestRate', e.target.value)}
              step="0.1"
              min="0"
              max="100"
              aria-describedby="interestRate-error"
            />
            <span style={{
              position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--text-muted)', fontWeight: 600
            }}>%</span>
          </div>
          {form.interestRate && (
            <input type="range" className="range-slider" min="1" max="30" step="0.1"
              value={form.interestRate || 0} onChange={e => handleChange('interestRate', e.target.value)}
              style={{ marginTop: 8 }}
            />
          )}
          {errors.interestRate && <p id="interestRate-error" style={{ color: '#f5515f', fontSize: 12, marginTop: 4 }} role="alert">{errors.interestRate}</p>}
        </div>

        {/* Tenure */}
        <div style={{ marginBottom: 20 }}>
          <label htmlFor="tenure" className="section-label">Loan Tenure</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="tenure"
              type="number"
              className="input-field"
              placeholder={form.tenureType === 'years' ? 'e.g. 20' : 'e.g. 240'}
              value={form.tenure}
              onChange={e => handleChange('tenure', e.target.value)}
              min="1"
              aria-describedby="tenure-error"
            />
            <div style={{ display: 'flex', borderRadius: 10, overflow: 'hidden', border: '1.5px solid var(--border-color)', flexShrink: 0 }}>
              {['years', 'months'].map(t => (
                <button key={t} type="button"
                  onClick={() => handleChange('tenureType', t)}
                  style={{
                    padding: '8px 14px', border: 'none', cursor: 'pointer', fontWeight: 600,
                    fontSize: 13, transition: 'all 0.2s',
                    background: form.tenureType === t ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                    color: form.tenureType === t ? 'white' : 'var(--text-secondary)',
                  }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {form.tenure && (
            <input type="range" className="range-slider" min="1" max={form.tenureType === 'years' ? 30 : 360}
              value={form.tenure || 0} onChange={e => handleChange('tenure', e.target.value)} style={{ marginTop: 8 }}
            />
          )}
          {errors.tenure && <p id="tenure-error" style={{ color: '#f5515f', fontSize: 12, marginTop: 4 }} role="alert">{errors.tenure}</p>}
        </div>

        {/* Processing Fee & Extra Payment */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
          <div>
            <label htmlFor="processingFee" className="section-label">Processing Fee (%)</label>
            <div style={{ position: 'relative' }}>
              <input
                id="processingFee"
                type="number"
                className="input-field"
                style={{ paddingRight: 34 }}
                placeholder="e.g. 1"
                value={form.processingFee}
                onChange={e => handleChange('processingFee', e.target.value)}
                step="0.1"
                min="0"
              />
              <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>%</span>
            </div>
            {errors.processingFee && <p style={{ color: '#f5515f', fontSize: 12, marginTop: 4 }}>{errors.processingFee}</p>}
          </div>
          <div>
            <label htmlFor="extraPayment" className="section-label">Extra Monthly Payment</label>
            <input
              id="extraPayment"
              type="number"
              className="input-field"
              placeholder="Optional"
              value={form.extraPayment}
              onChange={e => handleChange('extraPayment', e.target.value)}
              min="0"
            />
            {errors.extraPayment && <p style={{ color: '#f5515f', fontSize: 12, marginTop: 4 }}>{errors.extraPayment}</p>}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="btn-primary" style={{ flex: 1, fontSize: 16 }} id="calculate-btn">
            🧮 Calculate EMI
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary" id="reset-btn">
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
