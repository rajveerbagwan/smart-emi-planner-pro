import React, { useState, useMemo } from 'react';
import { generateAmortization, formatCurrency, exportToCSV } from '../utils/calculations';
import { useApp } from '../context/AppContext';

const PAGE_SIZE = 12;

export default function AmortizationTable({ result }) {
  const { currency } = useApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const schedule = useMemo(() =>
    generateAmortization(
      result.principal,
      parseFloat(result.form?.interestRate || 0),
      result.form?.tenureMonths || 0,
      parseFloat(result.form?.extraPayment || 0)
    ), [result]);

  const filtered = useMemo(() => {
    if (!search) return schedule;
    return schedule.filter(r => r.month.toString().includes(search));
  }, [schedule, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const fmt = (n) => formatCurrency(n, currency);

  const handleExportCSV = () => exportToCSV(schedule, 'amortization-schedule.csv');

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>Amortization Schedule</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{schedule.length} months total</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="number"
            className="input-field"
            placeholder="Search month..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ width: 140 }}
            aria-label="Search month number"
          />
          <button onClick={handleExportCSV} className="btn-secondary" style={{ fontSize: 13 }} id="export-csv-btn">
            📥 Export CSV
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table" aria-label="Amortization Schedule">
          <thead>
            <tr>
              <th>Month</th>
              <th>EMI</th>
              <th>Principal</th>
              <th>Interest</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {paged.map(row => (
              <tr key={row.month}>
                <td>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: 32, height: 32, borderRadius: 8,
                    background: 'rgba(108,99,255,0.15)', color: 'var(--accent-primary)',
                    fontWeight: 700, fontSize: 13
                  }}>
                    {row.month}
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{fmt(row.emi)}</td>
                <td style={{ color: '#43e97b' }}>{fmt(row.principal)}</td>
                <td style={{ color: '#f5515f' }}>{fmt(row.interest)}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{fmt(row.balance)}</td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  No months found matching "{search}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: page === 1 ? 'var(--bg-secondary)' : 'var(--accent-primary)',
              color: page === 1 ? 'var(--text-muted)' : 'white', fontWeight: 600
            }}
          >
            ‹ Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            let p = i + 1;
            if (totalPages > 7) {
              if (page <= 4) p = i + 1;
              else if (page >= totalPages - 3) p = totalPages - 6 + i;
              else p = page - 3 + i;
            }
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  width: 36, height: 36, borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontWeight: 600, transition: 'all 0.2s',
                  background: page === p ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                  color: page === p ? 'white' : 'var(--text-secondary)',
                }}
              >
                {p}
              </button>
            );
          })}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: page === totalPages ? 'var(--bg-secondary)' : 'var(--accent-primary)',
              color: page === totalPages ? 'var(--text-muted)' : 'white', fontWeight: 600
            }}
          >
            Next ›
          </button>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 8 }}>
            Page {page} of {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
