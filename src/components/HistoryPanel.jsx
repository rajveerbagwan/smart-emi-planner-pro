import React from 'react';
import { formatCurrency } from '../utils/calculations';
import { useApp } from '../context/AppContext';

export default function HistoryPanel() {
  const { history, clearHistory, currency } = useApp();
  const fmt = n => formatCurrency(n, currency);

  if (history.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
      <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No History Yet</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
        Calculate a loan and click "Save Calculation" to see it here.
      </p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>📋 Calculation History</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{history.length} saved calculation(s)</p>
        </div>
        <button onClick={clearHistory} className="btn-secondary" style={{ fontSize: 13 }} id="clear-history-btn">
          🗑️ Clear All
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {history.map((item, idx) => (
          <div key={item.id || idx} className="glass-card fade-in" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #6c63ff, #ff6584)',
                    borderRadius: 8, padding: '4px 12px',
                    fontSize: 13, fontWeight: 700, color: 'white'
                  }}>
                    {fmt(item.emi)}/mo
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.date}</span>
                </div>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Principal', value: fmt(item.principal) },
                    { label: 'Interest', value: fmt(item.totalInterest) },
                    { label: 'Total', value: fmt(item.totalPayment) },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
                <div>Rate: {item.form?.interestRate}%</div>
                <div>Tenure: {item.form?.tenureMonths}m</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
