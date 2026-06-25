import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoanInputForm from './components/LoanInputForm';
import SummaryDashboard from './components/SummaryDashboard';
import AmortizationTable from './components/AmortizationTable';
import Charts from './components/Charts';
import LoanComparison from './components/LoanComparison';
import PrepaymentAnalysis from './components/PrepaymentAnalysis';
import AffordabilityEligibility from './components/AffordabilityEligibility';
import HistoryPanel from './components/HistoryPanel';
import PDFReport from './components/PDFReport';

function AppContent() {
  const { activeTab, currency } = useApp();
  const [result, setResult] = useState(null);
  const [calcSubTab, setCalcSubTab] = useState('summary');

  const handleCalculate = (res) => {
    setResult(res);
    setCalcSubTab('summary');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Animated Background */}
      <div className="animated-bg" aria-hidden="true" />
      
      <Navbar />

      <main style={{ flex: 1, maxWidth: 1400, margin: '0 auto', padding: '32px 20px', width: '100%', position: 'relative', zIndex: 1 }}>
        
        {/* CALCULATOR TAB */}
        {activeTab === 'calculator' && (
          <div style={{ display: 'grid', gridTemplateColumns: result ? '380px 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
            {/* Left: Input Form */}
            <div>
              <LoanInputForm onCalculate={handleCalculate} />
              
              {/* Quick Guide */}
              {!result && (
                <div className="glass-card fade-in" style={{ padding: 20, marginTop: 16 }}>
                  <div style={{ fontWeight: 700, marginBottom: 12 }}>💡 How to Use</div>
                  {[
                    '1. Select your loan type',
                    '2. Enter loan amount & interest rate',
                    '3. Set tenure in years or months',
                    '4. Add optional processing fee',
                    '5. Click Calculate EMI',
                  ].map((step, i) => (
                    <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '4px 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                      {step}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Results */}
            {result && (
              <div className="fade-in">
                {/* Sub-tabs */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
                  {[
                    { id: 'summary', label: '📊 Summary' },
                    { id: 'charts', label: '📈 Charts' },
                    { id: 'amortization', label: '📋 Schedule' },
                    { id: 'report', label: '📄 Report' },
                  ].map(t => (
                    <button key={t.id} className={`tab-btn ${calcSubTab === t.id ? 'active' : ''}`}
                      onClick={() => setCalcSubTab(t.id)} id={`subtab-${t.id}`}>
                      {t.label}
                    </button>
                  ))}
                </div>

                {calcSubTab === 'summary' && <SummaryDashboard result={result} />}
                {calcSubTab === 'charts' && <Charts result={result} />}
                {calcSubTab === 'amortization' && <AmortizationTable result={result} />}
                {calcSubTab === 'report' && (
                  <div className="glass-card fade-in" style={{ padding: 32, textAlign: 'center' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
                    <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Download Your Report</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
                      Generate a professional PDF report with complete loan analysis, amortization schedule, and savings breakdown.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <PDFReport result={result} currency={currency} />
                    </div>
                    
                    {/* Report Preview */}
                    <div style={{ marginTop: 24, textAlign: 'left', background: 'var(--bg-secondary)', borderRadius: 12, padding: 20 }}>
                      <div style={{ fontWeight: 600, marginBottom: 12 }}>Report includes:</div>
                      {['✅ Loan Details & Parameters', '✅ Complete EMI Summary', '✅ Prepayment Savings Analysis', '✅ Amortization Schedule (12 months)', '✅ Professional Layout'].map(item => (
                        <div key={item} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '4px 0' }}>{item}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Welcome Banner when no result */}
            {!result && (
              <div className="fade-in" style={{ display: 'none' }}>
              </div>
            )}
          </div>
        )}

        {/* No result — show hero message in calculator */}
        {activeTab === 'calculator' && !result && (
          <div className="fade-in" style={{ marginTop: 24 }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(108,99,255,0.1), rgba(255,101,132,0.05))',
              border: '1px solid rgba(108,99,255,0.2)',
              borderRadius: 20, padding: 40, textAlign: 'center'
            }}>
              <div style={{ fontSize: 72, marginBottom: 16 }}>🏦</div>
              <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12 }}>
                <span className="gradient-text">Smart Loan Planning</span>
                <br />starts here
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 500, margin: '0 auto 24px' }}>
                Fill in your loan details on the left to get instant EMI calculations, charts, and a complete repayment analysis.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                {['🧮 Instant EMI', '📊 Visual Charts', '📋 Amortization', '📄 PDF Report'].map(f => (
                  <div key={f} style={{
                    background: 'var(--bg-card)', padding: '10px 20px', borderRadius: 10,
                    fontSize: 14, fontWeight: 600, border: '1px solid var(--border-color)'
                  }}>{f}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COMPARISON TAB */}
        {activeTab === 'comparison' && <LoanComparison />}

        {/* PREPAYMENT TAB */}
        {activeTab === 'prepayment' && <PrepaymentAnalysis />}

        {/* AFFORDABILITY TAB */}
        {activeTab === 'affordability' && <AffordabilityEligibility tab="affordability" />}

        {/* ELIGIBILITY TAB */}
        {activeTab === 'eligibility' && <AffordabilityEligibility tab="eligibility" />}

        {/* HISTORY TAB */}
        {activeTab === 'history' && <HistoryPanel />}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
